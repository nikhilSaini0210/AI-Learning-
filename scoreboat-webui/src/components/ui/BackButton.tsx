import { ArrowLeft } from "lucide-react";
import { type FC } from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  onClick?: () => void;
  title?: string;
}

const BackButton: FC<Props> = ({ onClick, title = "Back" }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      onClick={handleBack}
      className="flex items-center gap-2 text-gray-700 hover:text-gray-900 dark:text-gray-100 dark:hover:text-white transition-colors mb-6 sm:mb-8 group"
    >
      <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
      <span className="text-sm sm:text-base font-medium">{title}</span>
    </button>
  );
};

export default BackButton;
