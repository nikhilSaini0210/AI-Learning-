import { ArrowLeft } from "lucide-react";
import { type FC } from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  title?: string;
  onBack?: () => void;
}

const BackButton: FC<Props> = ({ title = "Back", onBack }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigate(-1);
  };

  return (
    <button
      onClick={handleBack}
      className="flex items-center gap-2 text-white/90 hover:text-white mb-4 transition-colors group"
    >
      <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
      <span className="font-medium">{title}</span>
    </button>
  );
};

export default BackButton;
