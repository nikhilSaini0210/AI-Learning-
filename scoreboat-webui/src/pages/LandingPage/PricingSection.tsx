import { useEffect, useMemo, type FC } from "react";
import { Check, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getFormatPricingPlans,
  type PricingPlan,
} from "../../types/payment.types";
import { usePublic } from "../../hooks/usePublic";
import Loader from "../../components/Loader/Loader";

interface Props {
  onClick?: (planType: string) => void;
  upgrade?: string;
}

const PricingSection: FC<Props> = ({ onClick, upgrade = "" }) => {
  const navigate = useNavigate();
  const { getActivePlans, publicPlans, publicLoading } = usePublic();

  const pricingPlans: PricingPlan[] = useMemo(() => {
    if (!publicPlans?.length) return [];

    const order = ["FREE", "TRY", "PRO"];

    return publicPlans
      .slice()
      .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code))
      .map(getFormatPricingPlans);
  }, [publicPlans]);

  const visiblePlans = useMemo(() => {
    if (!upgrade) return pricingPlans;

    if (upgrade === "FREE") {
      return pricingPlans.filter(
        (p) => p.planType === "TRY" || p.planType === "PRO",
      );
    }

    if (upgrade === "TRY") {
      return pricingPlans.filter((p) => p.planType === "PRO");
    }

    if (upgrade === "PRO") {
      return pricingPlans.filter((p) => p.planType === "TRY");
    }

    return pricingPlans;
  }, [pricingPlans, upgrade]);

  const getButtonStyle = (plan: PricingPlan) => {
    if (plan.planType === "FREE") {
      return `
      bg-white/90 text-gray-900
      hover:bg-white
      border border-white/40
    `;
    }

    if (plan.popular) {
      return `
      bg-gradient-to-r from-blue-600 to-cyan-500
      hover:from-blue-700 hover:to-cyan-600
      text-white shadow-lg shadow-blue-500/30
    `;
    }

    return `
    bg-emerald-600
    hover:bg-emerald-700
    text-white shadow-lg shadow-emerald-500/30
  `;
  };

  const onClickPlan = (planType: string) => {
    if (onClick) {
      onClick(planType);
    } else {
      navigate("/login", { state: { from: "plan" } });
    }
  };

  useEffect(() => {
    getActivePlans();
  }, [getActivePlans]);

  return (
    <section id="pricing" className="py-16">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold dark:text-white text-gray-900 mb-3">
            Choose Your Path to Success
          </h2>
          <p className="text-sm sm:text-lg text-gray-500 dark:text-gray-400">
            Start free and upgrade when you're ready to dominate
          </p>
        </div>

        {publicLoading ? (
          <Loader />
        ) : (
          <>
            <div
              className={`grid gap-6 items-stretch ${
                visiblePlans.length === 1
                  ? "grid-cols-1 justify-items-center"
                  : visiblePlans.length === 2
                    ? "grid-cols-1 md:grid-cols-2"
                    : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              {visiblePlans.map((plan, idx) => (
                <div
                  key={idx}
                  className={`relative rounded-2xl p-px bg-gradient-to-br ${
                    plan.gradient
                  }
              transition-all duration-500 hover:scale-[1.04]
              ${plan.popular ? "scale-[1.03] shadow-2xl shadow-blue-500/20" : ""}
              ${visiblePlans.length === 1 ? "max-w-md w-full" : ""}`}
                >
                  <div
                    className="
                rounded-2xl px-6 py-7 text-center text-white
                bg-white/10 dark:bg-white/5
                backdrop-blur-xl border border-white/20
                flex flex-col h-full min-h-[520px]
                "
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-3 py-1 rounded-full text-xs flex items-center gap-1 shadow-lg">
                        <Zap className="w-3 h-3" /> Most Popular
                      </div>
                    )}

                    {plan.badge && !plan.popular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs shadow-lg">
                        {plan.badge}
                      </div>
                    )}

                    <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                    <p className="text-sm text-white/80 mb-2">
                      {plan.subtitle}
                    </p>

                    <div className="mb-1">
                      <span className="text-4xl font-bold">{plan.price}</span>
                    </div>

                    <p className="text-sm text-white/70 mb-2">
                      Valid for{" "}
                      <span className="font-semibold">{plan.period}</span>
                    </p>

                    {plan.mrp && (
                      <p className="text-sm text-white/70 mb-6">
                        MRP <span className="line-through">{plan.mrp}</span>
                      </p>
                    )}

                    <ul className="space-y-2 mb-6 flex-1 text-left">
                      {plan.features.map((feature, fidx) => (
                        <li key={fidx} className="flex gap-2 items-start">
                          <Check className="w-4 h-4 text-white/90 mt-1 shrink-0" />
                          <span className="text-sm text-white/90">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => onClickPlan(plan.planType)}
                      className={`w-full mt-auto py-3 rounded-lg font-semibold text-sm
                  transition-all duration-300 ${getButtonStyle(plan)}`}
                    >
                      {plan.cta}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
              All paid plans come with a 7-day money-back guarantee. No
              questions asked.
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export default PricingSection;
