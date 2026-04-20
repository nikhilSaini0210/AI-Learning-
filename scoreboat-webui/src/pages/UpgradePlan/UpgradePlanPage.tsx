import { type FC, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PricingSection from "../LandingPage/PricingSection";
import BackButton from "../../components/ui/BackButton";
import { useAuth } from "../../hooks/useAuth";

const UpgradePlanPage: FC = () => {
  const navigate = useNavigate();
  const { userInfo } = useAuth();
  const onSelectPlan = (planType: string) => {
    navigate(`/payment/${planType}`);
  };

  const goToProfile = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handleBack = () => {
      goToProfile();
    };

    window.addEventListener("popstate", handleBack);

    return () => {
      window.removeEventListener("popstate", handleBack);
    };
  }, [goToProfile]);

  return (
    <div className="min-h-screen">
      <BackButton onClick={goToProfile} title="Back to Profile" />
      <div className="-mt-18">
        <PricingSection
          onClick={onSelectPlan}
          upgrade={userInfo?.subscription?.planType}
        />
      </div>
    </div>
  );
};

export default UpgradePlanPage;
