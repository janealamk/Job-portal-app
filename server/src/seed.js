import 'dotenv/config';
import { connectDb } from './config/db.js';
import { User } from './models/User.js';
import { Company } from './models/Company.js';
import { Job } from './models/Job.js';
import { Application } from './models/Application.js';
import { Interview } from './models/Interview.js';
import { computeMatch } from './services/matchEngine.js';

async function seed() {
  await connectDb();
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    Interview.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Portal Admin',
    email: 'admin@portal.com',
    password: 'Admin123!',
    role: 'admin',
  });

  const employer = await User.create({
    name: 'Ava Chen',
    email: 'employer@portal.com',
    password: 'Employer123!',
    role: 'employer',
    location: 'Austin, TX',
  });

  const company = await Company.create({
    name: 'Northstar Labs',
    description: 'Product-focused software studio building hiring tools and internal platforms.',
    website: 'https://northstar.example',
    industry: 'Software',
    size: '50-200',
    location: 'Austin, TX',
    owner: employer._id,
  });

  const seeker = await User.create({
    name: 'Jordan Miles',
    email: 'seeker@portal.com',
    password: 'Seeker123!',
    role: 'seeker',
    location: 'Austin, TX',
    headline: 'Full-stack engineer',
    experienceYears: 4,
    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Tailwind'],
    resumeText:
      'Full stack engineer with React Node.js Express MongoDB REST APIs Tailwind CSS job matching dashboards.',
  });

  const jobsData = [
    {
      title: 'Senior React Engineer',
      description:
        'Build hiring dashboards in React and Tailwind. Collaborate with backend on Node.js APIs.',
      requiredSkills: ['React', 'JavaScript', 'Tailwind', 'REST'],
      minExperience: 3,
      location: 'Austin, TX',
      type: 'hybrid',
      employmentType: 'full-time',
      salaryMin: 120000,
      salaryMax: 150000,
    },
    {
      title: 'MERN Stack Developer',
      description:
        'Own features across MongoDB, Express, React, and Node. Matching engine and analytics a plus.',
      requiredSkills: ['MongoDB', 'Express', 'React', 'Node.js'],
      minExperience: 2,
      location: 'Remote',
      type: 'remote',
      employmentType: 'full-time',
      salaryMin: 100000,
      salaryMax: 135000,
    },
    {
      title: 'Data Analyst',
      description: 'SQL, dashboards, and hiring funnel reporting. Python preferred.',
      requiredSkills: ['SQL', 'Python', 'Tableau'],
      minExperience: 2,
      location: 'Dallas, TX',
      type: 'onsite',
      employmentType: 'full-time',
      salaryMin: 85000,
      salaryMax: 105000,
    },
  ];

  const jobs = await Job.insertMany(
    jobsData.map((job) => ({ ...job, company: company._id, postedBy: employer._id }))
  );

  const first = jobs[0];
  const match = computeMatch(seeker, first);
  await Application.create({
    job: first._id,
    seeker: seeker._id,
    coverLetter: 'Excited to join Northstar and ship the matching dashboard.',
    matchScore: match.matchScore,
    matchedSkills: match.matchedSkills,
    status: 'shortlisted',
  });

  console.log('Seed complete');
  console.log('Admin     admin@portal.com / Admin123!');
  console.log('Employer  employer@portal.com / Employer123!');
  console.log('Seeker    seeker@portal.com / Seeker123!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
