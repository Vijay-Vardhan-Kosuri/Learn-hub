import { Link } from 'react-router-dom';
import { Github, Linkedin, Twitter, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#050811] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-slate-400">
              Master cloud engineering, full-stack development, cybersecurity, and applied AI with
              structured courses, interactive assessments, and verified certificates.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 transition hover:border-lime-400/50 hover:text-lime-400"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 transition hover:border-lime-400/50 hover:text-lime-400"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 transition hover:border-lime-400/50 hover:text-lime-400"
                aria-label="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/courses" className="hover:text-lime-400 transition-colors">
                  Explore Courses
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-lime-400 transition-colors">
                  Verify Certificate
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-lime-400 transition-colors">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/apply-instructor" className="hover:text-lime-400 transition-colors">
                  Become an Instructor
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/courses?category=web-development" className="hover:text-lime-400">
                  Web Development
                </Link>
              </li>
              <li>
                <Link to="/courses?category=cloud-computing" className="hover:text-lime-400">
                  Cloud Computing
                </Link>
              </li>
              <li>
                <Link to="/courses?category=cybersecurity" className="hover:text-lime-400">
                  Cybersecurity
                </Link>
              </li>
              <li>
                <Link to="/courses?category=artificial-intelligence" className="hover:text-lime-400">
                  Artificial Intelligence
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Contact &amp; Trust
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-lime-400" />
                <span>support@learnhub.io</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-lime-400" />
                <span>Enterprise RBAC &amp; Verified Credentials</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs sm:flex-row">
          <p>&copy; {new Date().getFullYear()} LearnHub Learning Management System. All rights reserved.</p>
          <p className="text-slate-500">Built for modern technical mastery.</p>
        </div>
      </div>
    </footer>
  );
}
