import { type FC } from "react";
import {
  companyLinks,
  examLinks,
  resourceLinks,
  socialLinks,
} from "../../utils/sda";

const FooterSection: FC = () => {
  return (
    <footer
      className="
        bg-gray-100 text-gray-800 
        dark:bg-gray-900 dark:text-white 
        py-10 sm:py-12 
        px-4 sm:px-6 lg:px-8
      "
    >
      <div className="max-w-7xl mx-auto">
        <div
          className="
            grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 
            gap-8 mb-8
          "
        >
          <div>
            <div className="text-2xl font-bold mb-3">ScoreBoat</div>

            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
              AI-powered competitive exam preparation platform helping thousands
              of students achieve their dreams.
            </p>

            <div className="flex gap-3">
              {socialLinks.map((socialLink, i) => (
                <a
                  key={i}
                  href={socialLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                      w-9 h-9 sm:w-10 sm:h-10 
                      bg-gray-200 dark:bg-gray-800 
                      rounded-full 
                      flex items-center justify-center 
                      hover:bg-gray-300 dark:hover:bg-gray-700 
                      transition-colors
                    "
                >
                  <socialLink.Icon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-white" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Exams</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
              {examLinks.map((item, idx) => (
                <li key={idx}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Resources</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
              {resourceLinks.map((item, idx) => (
                <li key={idx}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Company</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
              {companyLinks.map((item, idx) => (
                <li key={idx}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div
          className="
            border-t border-gray-300 dark:border-gray-800 
            pt-6 sm:pt-8 
            flex flex-col md:flex-row 
            justify-between items-center 
            text-xs sm:text-sm 
            text-gray-600 dark:text-gray-400
            text-center md:text-left
          "
        >
          <div>© 2026 ScoreBoat. All rights reserved.</div>
          <div className="mt-3 md:mt-0">Made with ❤️ for Indian students</div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
