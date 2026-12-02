import assert from 'node:assert/strict';
import test from 'node:test';
import { lessonMediaUrl } from '../Modules/Course/resources/js/pages/course-player/partials/lesson-media-url.ts';

test('legacy uploads open from nested player routes and mobile devices', () => {
   for (const source of ['lessons/work.pdf', './storage/lessons/work.pdf', 'storage/lessons/work.pdf', 'http://localhost:8000/storage/lessons/work.pdf']) {
      assert.equal(lessonMediaUrl(source), '/storage/lessons/work.pdf');
   }
});

test('preserves signed remote resources and native storage paths', () => {
   for (const source of ['/storage/lessons/a.pdf', 'https://cdn.example/storage/lessons/work.pdf?signature=123']) {
      assert.equal(lessonMediaUrl(source), source);
   }
});
