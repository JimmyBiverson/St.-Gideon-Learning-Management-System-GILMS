<?php

namespace App\Services;

use App\Models\ChunkedUpload;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LocalFileUploadService
{
    protected string $disk;

    public function __construct()
    {
        $this->disk = 'public';
    }

    public function initiateUpload(string $filename, string $mimeType, int $fileSize, int $userId, array $metadata = [])
    {
        $extension = pathinfo($filename, PATHINFO_EXTENSION);
        $filetype = $metadata['filetype'] ?? null;
        $isPrivate = in_array($filetype, ['update', 'lesson_video'], true);
        $disk = $isPrivate ? 'local' : $this->disk;
        $filePath = ($filetype === 'update' ? 'updates/' : 'lessons/').Str::uuid().'.'.$extension;

        // Create directory if it doesn't exist
        Storage::disk($disk)->makeDirectory(dirname($filePath));

        $uploadRecord = ChunkedUpload::create([
            'user_id' => $userId,
            'filename' => $filePath,
            'original_filename' => $filename,
            'file_path' => $filePath,
            'disk' => $disk,
            'mime_type' => $mimeType,
            'size' => $fileSize,
            'upload_id' => (string) Str::uuid(),
            'key' => $filePath,
            'status' => 'initialized',
            'chunks_completed' => 0,
            'total_chunks' => 0,
            'metadata' => $metadata,
        ]);

        return $uploadRecord;
    }

    protected function diskFor($upload): string
    {
        return isset($upload->disk) && $upload->disk ? $upload->disk : $this->disk;
    }

    public function uploadPart($upload, int $partNumber, string $partContent): array
    {
        $chunkPath = $upload->key.'.part'.$partNumber;
        Storage::disk($this->diskFor($upload))->put($chunkPath, $partContent);

        $upload->increment('chunks_completed');

        return [
            'PartNumber' => $partNumber,
            'ETag' => md5($partContent),
            // Don't include chunk_path in the response as it can be reconstructed
        ];
    }

    public function completeUpload($upload, array $parts): bool
    {
        $disk = Storage::disk($this->diskFor($upload));
        $mergePath = $upload->key.'.merging';
        $mergeHandle = null;

        try {
            usort($parts, fn ($a, $b) => $a['PartNumber'] <=> $b['PartNumber']);
            $partNumbers = array_map(fn (array $part): int => (int) $part['PartNumber'], $parts);

            if ($upload->total_chunks < 1 || $partNumbers !== range(1, $upload->total_chunks)) {
                throw new \RuntimeException('Upload is incomplete: chunk numbers are missing or duplicated.');
            }

            $disk->makeDirectory(dirname($mergePath));
            $mergeHandle = fopen($disk->path($mergePath), 'wb');
            if ($mergeHandle === false) {
                throw new \RuntimeException('Unable to open the upload merge target.');
            }

            foreach ($parts as $part) {
                $chunkPath = $part['chunk_path'] ?? ($upload->key.'.part'.$part['PartNumber']);

                if (! $disk->exists($chunkPath)) {
                    throw new \RuntimeException("Upload is incomplete: chunk {$part['PartNumber']} is missing.");
                }

                $chunkHandle = fopen($disk->path($chunkPath), 'rb');
                if ($chunkHandle === false) {
                    throw new \RuntimeException("Unable to read upload chunk {$part['PartNumber']}.");
                }

                try {
                    if (stream_copy_to_stream($chunkHandle, $mergeHandle) === false) {
                        throw new \RuntimeException("Unable to write upload chunk {$part['PartNumber']}.");
                    }
                } finally {
                    fclose($chunkHandle);
                }
            }

            if (! fclose($mergeHandle)) {
                throw new \RuntimeException('Unable to flush the completed upload.');
            }
            $mergeHandle = null;

            if ($disk->exists($upload->key) && ! $disk->delete($upload->key)) {
                throw new \RuntimeException('Unable to replace the previous upload file.');
            }
            if (! $disk->move($mergePath, $upload->key)) {
                throw new \RuntimeException('Unable to move the completed upload into place.');
            }

            foreach ($parts as $part) {
                $disk->delete($part['chunk_path'] ?? ($upload->key.'.part'.$part['PartNumber']));
            }

            $fileUrl = $this->diskFor($upload) === 'public'
                ? asset('storage/'.$upload->key)
                : null;

            $upload->update([
                'status' => 'completed',
                'file_path' => $upload->key,
                'file_url' => $fileUrl,
            ]);

            return true;
        } catch (\Throwable $e) {
            if (is_resource($mergeHandle)) {
                fclose($mergeHandle);
            }
            $disk->delete($mergePath);
            Log::error('Local file upload completion error: '.$e->getMessage());
            $upload->update(['status' => 'failed']);
            throw $e;
        }
    }

    public function abortUpload($upload): bool
    {
        $disk = Storage::disk($this->diskFor($upload));

        try {
            // Delete any partial chunks
            $chunks = $disk->files(dirname($upload->key));
            foreach ($chunks as $chunk) {
                if (str_starts_with($chunk, $upload->key.'.part')) {
                    $disk->delete($chunk);
                }
            }

            // Delete the final file if it exists
            if ($disk->exists($upload->key)) {
                $disk->delete($upload->key);
            }

            $upload->update(['status' => 'aborted']);

            return true;
        } catch (\Exception $e) {
            Log::error('Local upload abort error: '.$e->getMessage());

            return false;
        }
    }

    public function deleteFile(ChunkedUpload $upload): bool
    {
        $disk = Storage::disk($this->diskFor($upload));
        $chunkPrefix = $upload->key.'.part';

        foreach ($disk->files(dirname($upload->key)) as $path) {
            if (str_starts_with($path, $chunkPrefix) && ! $disk->delete($path)) {
                throw new \RuntimeException('Unable to delete an incomplete upload chunk.');
            }
        }

        if ($disk->exists($upload->key) && ! $disk->delete($upload->key)) {
            throw new \RuntimeException('Unable to delete the uploaded file.');
        }

        return (bool) $upload->delete();
    }
}
