<?php

return [
    'terms' => [
        ['Term I', '2026-02-02', '2026-05-01'],
        ['Term II', '2026-05-25', '2026-08-21'],
        ['Term III', '2026-09-14', '2026-12-04'],
    ],
    'classes' => [
        'Nursery – Baby' => 'nursery', 'Nursery – Middle' => 'nursery', 'Nursery – Top' => 'nursery',
        'P.1' => 'lower_primary', 'P.2' => 'lower_primary', 'P.3' => 'lower_primary',
        'P.4' => 'upper_primary', 'P.5' => 'upper_primary', 'P.6' => 'upper_primary', 'P.7' => 'upper_primary',
    ],
    // The last column enables eligibility for the school's internal best-four aggregate.
    'learning_areas' => [
        'nursery' => [
            ['ECD_REL', 'Relationships and social development', false],
            ['ECD_ENV', 'Exploring the environment', false],
            ['ECD_CARE', 'Self-care, health and growth', false],
            ['ECD_LANG', 'Language and communication', false],
            ['ECD_NUM', 'Early mathematical concepts', false],
        ],
        'lower_primary' => [
            ['MATH', 'Mathematics', false], ['ENG', 'English', false],
            ['LIT1', 'Literacy I', false], ['LIT2', 'Literacy II', false],
            ['PE', 'Physical Education', false], ['RE', 'Religious Education (CRE or IRE)', false],
            ['CPA', 'Creative Performing Arts', false], ['NEWS', 'News', false],
        ],
        'upper_primary' => [
            ['ENG', 'English', true], ['MATH', 'Mathematics', true],
            ['SCI', 'Integrated Science', true], ['SST', 'Social Studies', true],
            ['RE', 'Religious Education (CRE or IRE)', true], ['LOCAL', 'Local Language', false],
            ['CAPE1', 'Music, Dance and Drama', false], ['CAPE2', 'Physical Education', false],
            ['CAPE3', 'Art and Technology', false],
        ],
    ],
];
