<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class ExampleCourseSeeder extends Seeder
{
    public function run(): void
    {
        $instructor = User::where('email', 'instructor@coped.org')->first()
            ?? User::where('role', User::ROLE_STAFF)->first();

        if (! $instructor) {
            throw new RuntimeException('Create a staff instructor before seeding example courses.');
        }

        $courses = [
            [
                'title' => 'Data Analytics Essentials for Professionals',
                'description' => 'Learn to clean, explore, and communicate data insights using practical workflows for everyday business decisions.',
                'category_logo' => 'blue',
                'billing_type' => 'one_time',
                'price' => 250.00,
                'modules' => [
                    [
                        'title' => 'Foundations of Practical Data Analysis',
                        'description' => 'Frame useful questions and understand the data needed to answer them.',
                        'lesson' => 'Start with a clear question, identify the information needed, and check where the data came from. Review column names, data types, missing values, and duplicates before drawing conclusions.',
                    ],
                    [
                        'title' => 'Explore and Present Your Findings',
                        'description' => 'Summarize patterns and turn findings into clear recommendations.',
                        'lesson' => 'Compare relevant groups, look for meaningful changes over time, and choose a chart that supports the question. State the finding, its evidence, and one practical next step.',
                    ],
                ],
            ],
            [
                'title' => 'Workplace Communication Essentials',
                'description' => 'Build practical skills for clear workplace writing, productive meetings, and confident presentations.',
                'category_logo' => 'emerald',
                'billing_type' => 'free',
                'price' => 0.00,
                'modules' => [
                    [
                        'title' => 'Clear and Professional Writing',
                        'description' => 'Organize workplace messages around purpose, audience, and action.',
                        'lesson' => 'Put the purpose near the beginning, use short paragraphs, and make the requested action explicit. Before sending, check names, dates, attachments, and whether the tone fits the audience.',
                    ],
                    [
                        'title' => 'Meetings and Presentations',
                        'description' => 'Share ideas clearly and help a group reach useful decisions.',
                        'lesson' => 'Set an outcome for each meeting, share an agenda, and record decisions with owners and due dates. For presentations, lead with the main message and support it with a small number of relevant points.',
                    ],
                ],
            ],
            [
                'title' => 'Digital Safety and Cybersecurity Basics',
                'description' => 'Learn everyday habits for protecting accounts, devices, and personal information online.',
                'category_logo' => 'amber',
                'billing_type' => 'free',
                'price' => 0.00,
                'modules' => [
                    [
                        'title' => 'Protect Your Accounts and Devices',
                        'description' => 'Use stronger sign-in practices and keep devices up to date.',
                        'lesson' => 'Use a unique password for each account and enable multi-factor authentication where available. Install updates from trusted sources, lock devices when unattended, and keep recovery details current.',
                    ],
                    [
                        'title' => 'Recognize and Report Online Threats',
                        'description' => 'Spot suspicious messages and respond safely to unexpected requests.',
                        'lesson' => 'Pause when a message creates urgency, asks for credentials, or includes an unexpected link or attachment. Verify requests through a known contact method, avoid sharing sensitive information, and report suspicious messages through the appropriate channel.',
                    ],
                ],
            ],
        ];

        foreach ($courses as $definition) {
            $course = Course::updateOrCreate(
                ['title' => $definition['title']],
                [
                    'description' => $definition['description'],
                    'instructor_id' => $instructor->id,
                    'status' => 'published',
                    'course_mode' => 'certification',
                    'academic_year' => '2026 / 2027',
                    'category_logo' => $definition['category_logo'],
                    'billing_type' => $definition['billing_type'],
                    'price' => $definition['price'],
                ]
            );

            foreach ($definition['modules'] as $index => $moduleDefinition) {
                $module = $course->modules()->updateOrCreate(
                    ['order' => $index + 1],
                    [
                        'title' => $moduleDefinition['title'],
                        'description' => $moduleDefinition['description'],
                        'content_type' => 'link',
                        'media_url' => null,
                    ]
                );

                $module->lessons()->updateOrCreate(
                    ['order' => 1],
                    [
                        'title' => $moduleDefinition['title'],
                        'content_type' => 'text',
                        'content_url' => null,
                        'content' => $moduleDefinition['lesson'],
                        'duration' => 10,
                    ]
                );
            }
        }
    }
}
