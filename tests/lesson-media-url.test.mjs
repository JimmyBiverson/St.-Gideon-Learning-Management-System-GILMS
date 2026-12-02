import assert from 'node:assert/strict';
import test from 'node:test';
import { uploadedResourceUrl } from '../resources/js/lib/uploaded-resource-url.ts';

test('legacy uploads open from nested player routes and mobile devices', () => {
   for (const source of ['lessons/work.pdf', './storage/lessons/work.pdf', 'storage/lessons/work.pdf', 'http://localhost:8000/storage/lessons/work.pdf']) {
      assert.equal(uploadedResourceUrl(source), '/storage/lessons/work.pdf');
   }
});

test('preserves signed remote resources and native storage paths', () => {
   for (const source of ['/storage/lessons/a.pdf', 'https://cdn.example/storage/lessons/work.pdf?signature=123']) {
      assert.equal(uploadedResourceUrl(source), source);
   }
});

test('exam worksheets uploaded from the school LAN open on the current portal host', () => {
   assert.equal(uploadedResourceUrl('http://192.168.1.71:8080/storage/lessons/holiday.pdf'), '/storage/lessons/holiday.pdf');
});
