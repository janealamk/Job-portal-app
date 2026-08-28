import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { User } from '../models/User.js';
import { Interview } from '../models/Interview.js';

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function scoreBucket(score) {
  if (score >= 80) return '80+';
  if (score >= 50) return '50-79';
  return '0-49';
}

export async function employerAnalytics(req, res) {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).select('_id title');
    const jobIds = jobs.map((j) => j._id);
    const applications = await Application.find({ job: { $in: jobIds } });
    const interviews = await Interview.find({ proposedBy: req.user._id });

    const since = daysAgo(29);
    const byDayMap = {};
    for (let i = 0; i < 30; i += 1) {
      const d = daysAgo(29 - i);
      byDayMap[d.toISOString().slice(0, 10)] = 0;
    }
    const scoreDist = { '80+': 0, '50-79': 0, '0-49': 0 };
    const funnel = { applied: 0, shortlisted: 0, interview: 0, hired: 0, rejected: 0 };
    const perJobMap = Object.fromEntries(jobs.map((j) => [String(j._id), { title: j.title, total: 0 }]));

    for (const app of applications) {
      const day = new Date(app.createdAt).toISOString().slice(0, 10);
      if (byDayMap[day] !== undefined) byDayMap[day] += 1;
      scoreDist[scoreBucket(app.matchScore)] += 1;
      if (funnel[app.status] !== undefined) funnel[app.status] += 1;
      const jobKey = String(app.job);
      if (perJobMap[jobKey]) perJobMap[jobKey].total += 1;
    }

    res.json({
      totals: {
        jobs: jobs.length,
        applications: applications.length,
        interviews: interviews.length,
        avgScore:
          applications.length === 0
            ? 0
            : Math.round(applications.reduce((s, a) => s + a.matchScore, 0) / applications.length),
      },
      applicationsOverTime: Object.entries(byDayMap).map(([date, count]) => ({ date, count })),
      scoreDistribution: Object.entries(scoreDist).map(([bucket, count]) => ({ bucket, count })),
      appsPerJob: Object.values(perJobMap),
      funnel: Object.entries(funnel).map(([stage, count]) => ({ stage, count })),
      since,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Analytics failed' });
  }
}

export async function adminAnalytics(req, res) {
  try {
    const [users, jobs, applications, interviews, employers, seekers] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
      Interview.countDocuments(),
      User.countDocuments({ role: 'employer' }),
      User.countDocuments({ role: 'seeker' }),
    ]);
    const apps = await Application.find().select('matchScore status createdAt');
    const scoreDist = { '80+': 0, '50-79': 0, '0-49': 0 };
    const funnel = { applied: 0, shortlisted: 0, interview: 0, hired: 0, rejected: 0 };
    for (const app of apps) {
      scoreDist[scoreBucket(app.matchScore)] += 1;
      if (funnel[app.status] !== undefined) funnel[app.status] += 1;
    }
    res.json({
      totals: { users, jobs, applications, interviews, employers, seekers },
      scoreDistribution: Object.entries(scoreDist).map(([bucket, count]) => ({ bucket, count })),
      funnel: Object.entries(funnel).map(([stage, count]) => ({ stage, count })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Analytics failed' });
  }
}
