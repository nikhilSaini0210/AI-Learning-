import { useCallback, useEffect, useState, type FC } from "react";
import PaymentHistory from "../../components/Payment/PaymentHistory";
import Header from "../../components/ui/Header";
import type { Payment, PaymentStatus } from "../../types/payment.types";
import { paymentService } from "../../services/payment.service";
import { ApiError } from "../../utils/ApiError";
import { toast } from "react-hot-toast";
import Loader from "../../components/Loader/Loader";
import BackButton from "../../components/ui/BackButton";
import { useNavigate } from "react-router-dom";

const PaymentHistoryPage: FC = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<PaymentStatus | "ALL">("ALL");

  const goToProfile = useCallback(() => {
    navigate("/profile", { replace: true });
  }, [navigate]);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const statusFilter = filter === "ALL" ? undefined : filter;
      const data = await paymentService.getUserPayments(statusFilter);
      setPayments(data.payments);
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message || "Failed to load payment history");
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchPayments();
  }, [filter, fetchPayments]);

  return (
    <div className="min-h-screen">
      <BackButton onClick={goToProfile} title="Back to Profile" />
      <div className="mx-auto max-w-7xl py-4 sm:py-8 -mt-6 sm:-mt-10">
        <Header
          title="Payment History"
          subtitle="View and manage your past transactions and invoices"
        />
        {loading ? (
          <div className="flex items-center justify-center">
            <Loader />
          </div>
        ) : (
          <PaymentHistory
            payments={payments}
            filter={filter}
            onsetFilter={(filter: PaymentStatus) => setFilter(filter)}
          />
        )}
      </div>
    </div>
  );
};

export default PaymentHistoryPage;
