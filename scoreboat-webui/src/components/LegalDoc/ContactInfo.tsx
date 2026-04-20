import { Mail } from "lucide-react";
import { type FC } from "react";

const ContactInfo: FC = () => {
  return (
    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
      <Mail className="w-4 h-4" />
      <a href="mailto:admin@scoreboat.com" className="hover:underline">
        admin@scoreboat.com
      </a>
    </div>
  );
};

export default ContactInfo;
