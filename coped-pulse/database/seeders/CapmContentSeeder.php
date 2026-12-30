<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Module;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * CAPM course content, based solely on three source PDFs: the PMI CAPM Exam Content
 * Outline, the PM Learning 4-day training slides and the Performance Domain question set.
 */
class CapmContentSeeder extends Seeder
{
    private const ECO = '/storage/capm/CAPM-Exam-Content-Outline.pdf';

    private const SLIDES = '/storage/capm/CAPM-Training-Slides.pdf';

    private const QUESTIONS = '/storage/capm/CAPM-Performance-Domain-Questions.pdf';

    public function run(): void
    {
        $course = Course::where('title', 'like', 'Pengurusan Projek Profesional%')->first();

        if (! $course) {
            $this->command?->warn('CAPM course not found.');

            return;
        }

        $course->modules()->delete();
        $course->assessments()->delete();

        foreach ($this->modules() as $index => $data) {
            $module = $course->modules()->create([
                'order' => $index + 1,
                'title' => $data['title'],
                'description' => $data['description'],
                'content_type' => 'link',
            ]);

            $order = 1;
            foreach ($data['lessons'] as [$title, $body]) {
                $module->lessons()->create([
                    'title' => $title,
                    'content_type' => 'link',
                    'content' => $body,
                    'order' => $order++,
                ]);
            }

            foreach ($data['pdfs'] ?? [] as [$title, $url]) {
                if (Storage::disk('public')->exists(preg_replace('#^/storage/#', '', explode('#', $url)[0]))) {
                    $module->lessons()->create([
                        'title' => $title,
                        'content_type' => 'pdf',
                        'content_url' => $url,
                        'order' => $order++,
                    ]);
                }
            }

            $this->addQuestions($module, $data['quiz']);
        }

        foreach ($this->finalQuiz() as [$question, $options, $correct]) {
            $course->assessments()->create($this->row($course->id, null, $question, $options, $correct));
        }
    }

    private function addQuestions(Module $module, array $quiz): void
    {
        foreach ($quiz as [$question, $options, $correct]) {
            $module->assessments()->create($this->row($module->course_id, $module->id, $question, $options, $correct));
        }
    }

    private function row(int $courseId, ?int $moduleId, string $question, array $options, int $correct): array
    {
        return [
            'course_id' => $courseId,
            'module_id' => $moduleId,
            'question' => $question,
            'option_a' => $options[0],
            'option_b' => $options[1],
            'option_c' => $options[2],
            'option_d' => $options[3],
            'correct_option' => ['a', 'b', 'c', 'd'][$correct],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function modules(): array
    {
        return [
            [
                'title' => 'Module 1: Exam Overview and Project Fundamentals',
                'description' => 'The CAPM exam format, the four domains and the core definitions of project management.',
                'lessons' => [
                    ['The CAPM exam at a glance', "The CAPM exam has 150 questions: 135 are scored and 15 are unscored pretest questions. You have 3 hours, with a 10-minute break after question 75. You may attempt the exam up to 3 times within one year of eligibility. Applicants need 23 hours of project management education. Five question formats are used (including multiple choice, multiple response, matching, hotspot and fill-in-the-blank).\n\nDomain weights (Exam Content Outline 2023):\n- Domain 1: Project Management Fundamentals and Core Concepts, 36%\n- Domain 2: Predictive, Plan-Based Methodologies, 17%\n- Domain 3: Agile Frameworks/Methodologies, 20%\n- Domain 4: Business Analysis Frameworks, 27%"],
                    ['What is a project?', "A project is a temporary initiative in a unique context, undertaken to create value. It ends when one of these conditions is met: objectives are achieved, objectives cannot be met, funding is exhausted, the need no longer exists, or the project is terminated for legal or other reasons.\n\nProjects differ from operations: projects are temporary and unique; operations are ongoing and repetitive.\n\nProject, program and portfolio:\n- Project: delivers a specific output within a defined scope.\n- Program: a group of related projects managed together for benefits not available individually.\n- Portfolio: a collection of projects, programs and operations managed to meet strategic objectives."],
                    ['Approaches and key terms', "Development approaches: predictive (plan-driven, scope fixed early), adaptive/agile (iterative, change-friendly) and hybrid (a mix of both).\n\nKey terms:\n- Assumption: a factor believed to be true without proof.\n- Constraint: a limiting factor on the project.\n- Risk: an uncertain event that may affect objectives (positive or negative).\n- Issue: a risk that has already occurred, or a current problem.\n\nA project is a vehicle for change: it produces outputs (deliverables), which lead to outcomes (changes in behaviour or capability), which deliver benefits (value to the organization)."],
                ],
                'pdfs' => [['Source: PMI CAPM Exam Content Outline', self::ECO]],
                'quiz' => [
                    ['How many questions on the CAPM exam are scored?', ['150', '135', '120', '100'], 1],
                    ['Which domain carries the highest weight in the exam?', ['Predictive, Plan-Based Methodologies', 'Agile Frameworks', 'Project Management Fundamentals and Core Concepts', 'Business Analysis Frameworks'], 2],
                    ['A project is best described as:', ['An ongoing set of repetitive activities', 'A temporary initiative in a unique context undertaken to create value', 'A group of related programs', 'A permanent organizational unit'], 1],
                    ['Which is NOT a condition that ends a project?', ['Objectives achieved', 'Funding exhausted', 'The team prefers a new project', 'The need no longer exists'], 2],
                    ['A group of related projects managed together to gain benefits not available individually is a:', ['Portfolio', 'Program', 'Operation', 'Phase'], 1],
                ],
            ],
            [
                'title' => 'Module 2: Principles, Performance Domains and Roles',
                'description' => 'The project management principles, performance domains, focus areas and roles.',
                'lessons' => [
                    ['Principles and performance domains', "PMBOK Guide principles guide behaviour and decision-making across all projects. The standard groups work into seven performance domains (areas of activity that work together to deliver outcomes). Four of them are covered in depth by the question set: Governance, Scope, Schedule and Finance (Cost), alongside stakeholders, resources and risk.\n\nFive focus areas describe the work in a project: initiating, planning, executing, monitoring and controlling, and closing."],
                    ['Roles and leadership', "Key roles:\n- Project manager: leads the team to achieve project objectives.\n- Sponsor: provides resources and support, and signs the project charter.\n- Project team: performs the work.\n\nManagement vs leadership: management focuses on getting work done (planning, controlling); leadership focuses on guiding and inspiring people. Emotional intelligence (EQ) helps a project manager understand and manage their own and others' emotions."],
                ],
                'pdfs' => [['Source: Training slides, Day 1', self::SLIDES.'#page=1']],
                'quiz' => [
                    ['Who typically signs the project charter?', ['Project team member', 'Sponsor', 'Vendor', 'Customer service'], 1],
                    ['Which best describes leadership (as opposed to management)?', ['Controlling cost variances', 'Guiding and inspiring people', 'Filing project documents', 'Tracking defects'], 1],
                    ['How many focus areas describe the work in a project (initiating through closing)?', ['Three', 'Four', 'Five', 'Seven'], 2],
                    ['Emotional intelligence helps a project manager to:', ['Calculate EAC', 'Understand and manage own and others\' emotions', 'Create a WBS', 'Estimate cost'], 1],
                ],
            ],
            [
                'title' => 'Module 3: Project Planning Documents and Constraints',
                'description' => 'The project management plan, charter, baselines and the planning areas.',
                'lessons' => [
                    ['Plan, charter and baselines', "The project management plan describes how the project is executed, monitored and controlled. The project charter formally authorizes the project and is signed by the sponsor. Baselines (scope, schedule, cost) together form the performance measurement baseline used to compare actual performance with the plan.\n\nThe triple constraint is scope, schedule and cost; changing one normally affects the others (quality is affected too)."],
                    ['Scope, schedule and cost planning', "Scope: the scope management plan defines how scope is defined and controlled; the WBS breaks work down. Scope creep is uncontrolled addition of scope; gold plating is adding extras the customer did not ask for. Both should be avoided.\n\nSchedule: milestones mark key points; the critical path method (CPM) finds the longest path.\n\nCost: estimating, budget and reserves; earned value management (EVM) measures performance."],
                    ['Quality, risk and stakeholders', "Quality assurance (QA) focuses on processes; quality control (QC) focuses on inspecting deliverables. Cost of quality includes prevention, appraisal and failure costs.\n\nRisk: plan, identify, analyse and respond. Responses to threats: avoid, mitigate, transfer, accept. Stakeholders: identify, analyse and engage. The number of communication channels among n people is n(n-1)/2."],
                ],
                'quiz' => [
                    ['Adding features the customer did not request is called:', ['Scope creep', 'Gold plating', 'Crashing', 'Fast-tracking'], 1],
                    ['With 5 stakeholders, how many communication channels exist?', ['5', '10', '15', '20'], 1],
                    ['Which focuses on inspecting deliverables?', ['Quality assurance', 'Quality control', 'Risk planning', 'Cost of quality'], 1],
                    ['The performance measurement baseline combines:', ['Scope, schedule and cost baselines', 'Risk and quality plans', 'Charter and business case', 'Resource and procurement plans'], 0],
                ],
            ],
            [
                'title' => 'Module 4: Governance and Project Integration (Day 2)',
                'description' => 'Lifecycles, PMO, initiation, business case, charter, change control and the process groups.',
                'lessons' => [
                    ['Lifecycles, PMO and initiation', "Project lifecycles may be predictive, iterative, incremental, agile or hybrid. A PMO (project management office) can be supportive (provides templates and advice), controlling (requires compliance) or directive (directly manages projects).\n\nInitiation is triggered by a business need and strategic alignment. A feasibility study and business case justify the project; the project charter formally authorizes it."],
                    ['Integration and change control', "Integration includes developing the project charter, developing the project management plan, directing and managing the work, managing knowledge, monitoring and controlling, performing integrated change control and closing.\n\nChanges go through the change control process; the change control board (CCB) approves or rejects change requests. The 49-process model groups processes into process groups (2 initiating, 24 planning, 10 executing, 11 monitoring and controlling, 2 closing in PMBOK 6); the course slides present the sequence of governance processes with sourcing and knowledge management."],
                ],
                'pdfs' => [['Source: Training slides, Day 2', self::SLIDES.'#page=83'], ['Source: Performance domain questions', self::QUESTIONS]],
                'quiz' => [
                    ['A PMO that requires compliance with project standards is:', ['Supportive', 'Controlling', 'Informal', 'Passive'], 1],
                    ['Which approves or rejects change requests?', ['Project team', 'Change control board', 'Vendor', 'End user'], 1],
                    ['Which document formally authorizes the project?', ['WBS', 'Risk register', 'Project charter', 'Schedule'], 2],
                    ['A project is triggered by:', ['A business need', 'A completed WBS', 'The final report', 'A test case'], 0],
                ],
            ],
            [
                'title' => 'Module 5: Scope Management (Day 2)',
                'description' => 'Scope planning, requirements, WBS, validation and control.',
                'lessons' => [
                    ['Planning and defining scope', "Scope management processes: plan scope management, collect requirements (elicit and analyze), define scope, create the WBS, validate scope and control scope.\n\nThe WBS is a hierarchical decomposition of the total work. The 100% rule: the WBS must include all work and only the work in the scope. A work package is the lowest level, commonly sized at no more than 80 hours of effort. The scope baseline consists of the scope statement, WBS and WBS dictionary."],
                    ['Validating and controlling scope', 'Validate scope is formal acceptance of completed deliverables by the customer/sponsor; control quality checks deliverables for correctness (done first). Control scope manages changes to the scope baseline and prevents scope creep (uncontrolled expansion) and gold plating (unrequested extras).'],
                ],
                'pdfs' => [['Source: Training slides, Day 2 (scope)', self::SLIDES.'#page=100']],
                'quiz' => [
                    ['The scope baseline consists of:', ['Scope statement, WBS and WBS dictionary', 'Charter and business case', 'Schedule and cost', 'Risk register and issue log'], 0],
                    ['The lowest level of the WBS is called a:', ['Work package', 'Milestone', 'Phase', 'Baseline'], 0],
                    ['Formal acceptance of deliverables by the customer is:', ['Control quality', 'Validate scope', 'Control scope', 'Define scope'], 1],
                    ['Uncontrolled expansion of scope is:', ['Gold plating', 'Scope creep', 'Fast-tracking', 'Crashing'], 1],
                ],
            ],
            [
                'title' => 'Module 6: Schedule Management (Day 2)',
                'description' => 'Dependencies, critical path, float, agile scheduling and schedule compression.',
                'lessons' => [
                    ['Dependencies and the critical path', "Dependencies: finish-to-start (FS), start-to-start (SS), finish-to-finish (FF), start-to-finish (SF). A lead accelerates a successor; a lag delays it.\n\nCPM: the critical path is the longest path through the network and has zero total float. Total float = LS - ES (or LF - EF). Worked example: if A -> B -> D = 12 days and the path through C is shorter, C has float equal to the difference (7 days in the slide example)."],
                    ['Agile scheduling and compression', "In agile, work is delivered in sprints; velocity measures work completed per sprint and the burndown chart shows remaining work.\n\nSchedule compression: crashing adds resources (cost increases); fast-tracking performs activities in parallel (risk increases). Schedule performance: SV = EV - PV; SPI = EV / PV. SPI above 1.0 means ahead of schedule."],
                ],
                'pdfs' => [['Source: Training slides, Day 2 (schedule)', self::SLIDES.'#page=115']],
                'quiz' => [
                    ['The critical path has:', ['Maximum float', 'Zero total float', 'The shortest duration', 'No dependencies'], 1],
                    ['Performing activities in parallel to shorten the schedule is:', ['Crashing', 'Fast-tracking', 'Leveling', 'Smoothing'], 1],
                    ['SPI = ?', ['EV / AC', 'EV / PV', 'PV / EV', 'AC / EV'], 1],
                    ['Adding resources to shorten the schedule is:', ['Crashing', 'Fast-tracking', 'Gold plating', 'Decomposition'], 0],
                ],
            ],
            [
                'title' => 'Module 7: Finance and Earned Value (Day 3)',
                'description' => 'Cost estimating, budgeting, reserves and earned value management.',
                'lessons' => [
                    ['Estimating and budgeting', 'Estimating techniques: analogous, parametric, bottom-up and three-point estimating (PERT = (O + 4M + P) / 6). The cost budget aggregates estimates and adds reserves: contingency reserves for known-unknowns (in the cost baseline) and management reserves for unknown-unknowns (outside the baseline).'],
                    ['Earned value management', "Terms: PV (planned value), EV (earned value), AC (actual cost), BAC (budget at completion).\n- CV = EV - AC; SV = EV - PV\n- CPI = EV / AC; SPI = EV / PV\n- EAC = BAC / CPI; ETC = EAC - AC; VAC = BAC - EAC\n\nFence exercise: PV 3000, EV 2500, AC 2800, BAC 4000 -> CV = -300, CPI = 0.89, EAC = 4,480 (over budget). A CPI below 1 means cost overrun."],
                ],
                'pdfs' => [['Source: Training slides, Day 3', self::SLIDES.'#page=141'], ['Source: Performance domain questions', self::QUESTIONS]],
                'quiz' => [
                    ['CPI = ?', ['EV / PV', 'EV / AC', 'AC / EV', 'PV / AC'], 1],
                    ['With PV 3000, EV 2500, AC 2800, CV is:', ['-500', '-300', '300', '500'], 1],
                    ['With BAC 4000 and CPI 0.89, EAC (rounded) is:', ['3,560', '4,000', '4,480', '4,890'], 2],
                    ['Reserves for unknown-unknowns are:', ['Contingency reserves', 'Management reserves', 'Baseline costs', 'Sunk costs'], 1],
                ],
            ],
            [
                'title' => 'Module 8: Stakeholders and Resources (Day 3)',
                'description' => 'Stakeholder analysis, engagement, communications, resource planning and conflict resolution.',
                'lessons' => [
                    ['Stakeholder management', 'Identify stakeholders, then analyse them with a power/interest grid or salience model. Prioritize requirements with MoSCoW, the 100-point method or Kano. Engagement levels run from unaware to leading. The communications plan defines push (email), pull (intranet) and interactive (meetings) methods. Manage engagement continuously.'],
                    ['Resource management', "Plan resources, estimate resources, acquire resources, develop the team, manage the team and control resources. A RACI chart assigns Responsible, Accountable, Consulted and Informed roles.\n\nFive conflict-resolution techniques: collaborate/problem-solve (preferred), compromise, smooth/accommodate, force/direct and withdraw/avoid. Resource leveling adjusts the schedule to resource limits; resource smoothing adjusts within float."],
                ],
                'pdfs' => [['Source: Training slides, Day 3 (stakeholders/resources)', self::SLIDES.'#page=160']],
                'quiz' => [
                    ['The preferred conflict-resolution technique is:', ['Force', 'Withdraw', 'Collaborate / problem-solve', 'Smooth'], 2],
                    ['A RACI chart assigns:', ['Costs', 'Roles and responsibilities', 'Risks', 'Quality metrics'], 1],
                    ['An email sent to stakeholders is which communication method?', ['Push', 'Pull', 'Interactive', 'Informal'], 0],
                    ['Resource leveling:', ['Uses float without changing the end date', 'Adjusts the schedule to resource constraints', 'Adds contingency', 'Removes the critical path'], 1],
                ],
            ],
            [
                'title' => 'Module 9: Risk Management (Day 4)',
                'description' => 'Risk processes, analysis, response strategies and the risk register.',
                'lessons' => [
                    ['Risk fundamentals', "Six risk processes: plan risk management, identify risks, perform qualitative analysis, perform quantitative analysis, plan risk responses, implement risk responses (plus monitor risks). Risk appetite is the willingness to take risk; threshold is the limit beyond which action is needed.\n\nA risk is a future uncertain event; an issue has already happened; a concern is a worry not yet assessed. Qualitative analysis ranks risks by probability and impact; quantitative analysis uses numbers, e.g. EMV = probability x impact (0.4 x 2000 = 800)."],
                    ['Responding to risk', 'Threat responses: escalate, avoid, transfer, mitigate, accept. Opportunity responses: exploit, enhance, share, accept. Residual risk remains after a response; secondary risk arises because of a response. Contingent responses are triggered only if a defined event occurs. The risk register records risks and responses; the risk management plan describes how risk is managed.'],
                ],
                'pdfs' => [['Source: Training slides, Day 4', self::SLIDES.'#page=181']],
                'quiz' => [
                    ['EMV for probability 0.4 and impact 2000 is:', ['400', '800', '1,200', '2,000'], 1],
                    ['A risk that has already occurred is called:', ['A threat', 'An issue', 'An assumption', 'A constraint'], 1],
                    ['A risk that arises because of a response is:', ['Residual risk', 'Secondary risk', 'Opportunity', 'Constraint'], 1],
                    ['Which is a response to a positive risk (opportunity)?', ['Mitigate', 'Transfer', 'Exploit', 'Avoid'], 2],
                ],
            ],
            [
                'title' => 'Module 10: Closing, Business Analysis and Exam Strategy (Day 4)',
                'description' => 'Closing a project or phase, business analysis tasks and exam tactics.',
                'lessons' => [
                    ['Closing and business analysis', "Closing a project or phase finalizes all activities, obtains acceptance, archives records and releases resources.\n\nDomain 4 (Business Analysis, 27%) covers: BA roles and responsibilities, stakeholder communication, requirements gathering tools and techniques, product roadmaps, how the chosen methodology influences BA, and validating requirements with acceptance criteria."],
                    ['Exam strategy', 'Exam tactics: read the whole question, decode what is really asked, eliminate distractors, choose the approach that fits the lens (predictive, agile or hybrid), and move from recall to judgment. Practice with many questions; the slides recommend a structured study plan with a daily rhythm in the final two days before the exam (T-2 and T-1).'],
                ],
                'pdfs' => [['Source: Training slides, Day 4 (exam strategy)', self::SLIDES.'#page=195']],
                'quiz' => [
                    ['Domain 4 of the exam covers:', ['Agile frameworks', 'Business analysis frameworks', 'Predictive methods', 'Fundamentals'], 1],
                    ['Closing a project includes:', ['Releasing resources and archiving records', 'Creating the charter', 'Starting execution', 'Collecting requirements'], 0],
                    ['The best exam tactic when unsure is to:', ['Guess immediately', 'Eliminate distractors and apply the right approach lens', 'Skip all questions', 'Choose the longest answer'], 1],
                    ['Product roadmaps are part of:', ['Risk management', 'Business analysis', 'Procurement', 'Closing only'], 1],
                ],
            ],
        ];
    }

    /**
     * @return array<int, array{0: string, 1: array<int, string>, 2: int}>
     */
    private function finalQuiz(): array
    {
        return [
            ['How many scored questions are on the CAPM exam?', ['150', '135', '120', '100'], 1],
            ['Which domain has the highest exam weight (36%)?', ['Business Analysis', 'Agile', 'Fundamentals and Core Concepts', 'Predictive'], 2],
            ['A temporary initiative in a unique context undertaken to create value is a:', ['Program', 'Project', 'Portfolio', 'Operation'], 1],
            ['Who signs the project charter?', ['Sponsor', 'Team member', 'Vendor', 'Tester'], 0],
            ['Adding unrequested extras is called:', ['Scope creep', 'Crashing', 'Gold plating', 'Leveling'], 2],
            ['The scope baseline is the scope statement, WBS and:', ['WBS dictionary', 'Risk register', 'Charter', 'Budget'], 0],
            ['Formal customer acceptance of deliverables is:', ['Validate scope', 'Control quality', 'Control scope', 'Define scope'], 0],
            ['A work package is commonly no larger than:', ['8 hours', '40 hours', '80 hours', '800 hours'], 2],
            ['The critical path is the path with:', ['Zero total float', 'Most resources', 'Highest cost', 'Most risk'], 0],
            ['Fast-tracking mainly increases:', ['Cost', 'Risk', 'Scope', 'Float'], 1],
            ['Crashing mainly increases:', ['Risk of rework only', 'Cost', 'Float', 'Scope'], 1],
            ['SPI above 1.0 means the project is:', ['Behind schedule', 'On budget only', 'Ahead of schedule', 'Over budget'], 2],
            ['CPI = ?', ['EV / PV', 'AC / EV', 'EV / AC', 'PV / EV'], 2],
            ['If CPI is 0.89, the project is:', ['Under budget', 'Over budget', 'On schedule', 'Ahead of schedule'], 1],
            ['EAC (CPI method) = ?', ['BAC x CPI', 'BAC / CPI', 'BAC - AC', 'AC / CPI'], 1],
            ['PV 3000, EV 2500, AC 2800: CV is:', ['-300', '-500', '300', '500'], 0],
            ['Contingency reserves cover:', ['Unknown-unknowns', 'Known-unknowns', 'Sunk costs', 'Management fees'], 1],
            ['Number of communication channels for 6 people:', ['6', '12', '15', '30'], 2],
            ['The preferred conflict resolution technique is:', ['Force', 'Collaborate', 'Withdraw', 'Smooth'], 1],
            ['A PMO that directly manages projects is:', ['Supportive', 'Controlling', 'Directive', 'Informal'], 2],
            ['Approves or rejects change requests:', ['Change control board', 'Team', 'Vendor', 'Customer service'], 0],
            ['EMV for probability 0.4 and impact 2000:', ['400', '800', '1,600', '2,000'], 1],
            ['A risk that has already happened is a(n):', ['Threat', 'Opportunity', 'Issue', 'Assumption'], 2],
            ['Secondary risk is one that:', ['Remains after a response', 'Arises because of a response', 'Is positive', 'Is accepted'], 1],
            ['Responses to opportunities include:', ['Avoid', 'Transfer', 'Exploit', 'Mitigate'], 2],
            ['QA focuses on:', ['Inspecting deliverables', 'Process', 'Cost', 'Schedule'], 1],
            ['Resource leveling changes the:', ['Scope', 'Schedule to fit resource limits', 'Charter', 'Quality plan'], 1],
            ['An email to stakeholders is a(n) ___ method:', ['Pull', 'Interactive', 'Push', 'Formal'], 2],
            ['Domain 4 (27%) covers:', ['Agile', 'Business analysis', 'Predictive', 'Fundamentals'], 1],
            ['The 3-point (PERT) estimate formula is:', ['(O+M+P)/3', '(O+4M+P)/6', '(P-O)/6', 'O+M+P'], 1],
        ];
    }
}
