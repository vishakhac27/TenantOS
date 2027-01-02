
import { useEffect, useState } from "react";
import { Page } from "../../components/common/ui";
import { apiRequest } from "../../services/api";
import "./TenantBilling.css";

export default function TenantBilling() {
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBilling = async () => {
      try {
        setLoading(true);
        setError("");

        const [summaryResponse, invoiceResponse] = await Promise.all([
          apiRequest("/billing/summary"),
          apiRequest("/billing/invoices"),
        ]);

        setSummary(summaryResponse.data);
        setInvoices(invoiceResponse.data?.invoices || []);
      } catch (err) {
        setError(err.message || "Failed to load billing details");
      } finally {
        setLoading(false);
      }
    };

    fetchBilling();
  }, []);

  const plan = summary?.plan;
  const subscription = summary?.subscription;
  const usage = summary?.usage || {};

  const planName = plan?.name || subscription?.planCode || "Not set";
  const currency = subscription?.currency || "INR";

  const totalInvoices = invoices.length;
  const paidInvoices = invoices.filter(
    (i) => i.status === "paid"
  ).length;
  const pendingInvoices = invoices.filter(
    (i) => i.status === "open"
  ).length;

  const totalAmount = invoices.reduce(
    (sum, i) => sum + Number(i.amount || 0),
    0
  );

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const statusClass = (status) =>
    `billing-status ${
      status === "past_due" ? "past-due" : status || "inactive"
    }`;

  return (
    <Page
      title="Billing"
      note="Manage your subscription and view invoice history."
    >
      <div className="tenant-billing">

        {loading && (
          <div className="billing-message">
            Loading billing details...
          </div>
        )}

        {error && (
          <div className="billing-message billing-error">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>

            {/* Subscription Overview */}
            <div className="billing-subscription">

              <div className="billing-subscription-top">
                <div>
                  <p className="billing-eyebrow">
                    CURRENT SUBSCRIPTION
                  </p>

                  <h2 className="billing-plan-name">
                    {planName}
                  </h2>

                  <p className="billing-description">
                    Your company's current subscription plan
                  </p>
                </div>

                <span
                  className={statusClass(
                    subscription?.status === "past_due"
                      ? "past_due"
                      : subscription
                      ? "active"
                      : "inactive"
                  )}
                >
                  {subscription?.status === "past_due"
                    ? "Past Due"
                    : subscription
                    ? "Active"
                    : "Not Set"}
                </span>
              </div>

              <div className="billing-subscription-details">

                <div>
                  <p className="billing-detail-label">
                    Monthly Price
                  </p>

                  <h3 className="billing-detail-value">
                    {formatAmount(
                      subscription?.priceMonthly ??
                      plan?.priceMonthly ??
                      0
                    )}
                  </h3>
                </div>

                <div>
                  <p className="billing-detail-label">
                    Active Users
                  </p>

                  <h3 className="billing-detail-value">
                    {usage.activeUsers ?? 0} /{" "}
                    {usage.maxUsers ?? "Unlimited"}
                  </h3>
                </div>

                <div>
                  <p className="billing-detail-label">
                    Pending Invitations
                  </p>

                  <h3 className="billing-detail-value">
                    {usage.pendingInvitations ?? 0}
                  </h3>
                </div>

              </div>
            </div>

            {/* Billing Statistics */}
            <div className="billing-stats">

              <div className="billing-stat-card">
                <p className="billing-stat-label">
                  Total Invoices
                </p>

                <h2 className="billing-stat-value">
                  {totalInvoices}
                </h2>

                <p className="billing-stat-note">
                  All invoices
                </p>
              </div>

              <div className="billing-stat-card">
                <p className="billing-stat-label">
                  Paid Invoices
                </p>

                <h2 className="billing-stat-value success">
                  {paidInvoices}
                </h2>

                <p className="billing-stat-note">
                  Successfully paid
                </p>
              </div>

              <div className="billing-stat-card">
                <p className="billing-stat-label">
                  Pending Invoices
                </p>

                <h2 className="billing-stat-value warning">
                  {pendingInvoices}
                </h2>

                <p className="billing-stat-note">
                  Awaiting payment
                </p>
              </div>

              <div className="billing-stat-card">
                <p className="billing-stat-label">
                  Total Billed
                </p>

                <h2 className="billing-stat-value">
                  {formatAmount(totalAmount)}
                </h2>

                <p className="billing-stat-note">
                  Across all invoices
                </p>
              </div>

            </div>

            {/* Invoice History */}
            <div className="billing-panel">

              <div className="billing-panel-heading">
                <h2>Invoice History</h2>

                <p>
                  View your company's billing transactions.
                </p>
              </div>

              <div className="billing-table-wrap">
                <table className="billing-table">

                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="invoice-number">
                          {invoice.number || "-"}
                        </td>

                        <td>
                          {invoice.issuedAt
                            ? new Date(
                                invoice.issuedAt
                              ).toLocaleDateString("en-IN")
                            : "-"}
                        </td>

                        <td>
                          {invoice.currency || currency}{" "}
                          {Number(
                            invoice.amount || 0
                          ).toLocaleString("en-IN")}
                        </td>

                        <td>
                          <span
                            className={statusClass(invoice.status)}
                          >
                            {invoice.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {!invoices.length && (
                      <tr>
                        <td
                          colSpan="4"
                          className="billing-empty"
                        >
                          No invoices found.
                        </td>
                      </tr>
                    )}
                  </tbody>

                </table>
              </div>
            </div>

          </>
        )}
      </div>
    </Page>
  );
}
