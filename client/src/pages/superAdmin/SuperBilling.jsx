
import { useEffect, useState } from "react";
import { Page } from "../../components/common/ui";
import { platformApiRequest } from "../../services/api";

export default function SuperBilling() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await platformApiRequest("/platform/invoices");
      setInvoices(response.data.invoices || []);
    } catch (err) {
      setError(err.message || "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const updateInvoice = async (id, action) => {
    try {
      setError("");

      if (action === "paid") {
        const method = window.prompt(
          "Enter payment method: card, bank_transfer, cash or other"
        );

        if (!method) return;

        const reference = window.prompt("Enter payment reference (optional)") || "";

        await platformApiRequest(`/platform/invoices/${id}/payments`, {
          method: "POST",
          body: JSON.stringify({ method: method.trim().toLowerCase(), reference }),
        });
      } else {
        if (!window.confirm("Are you sure you want to void this invoice?")) return;

        await platformApiRequest(`/platform/invoices/${id}/void`, {
          method: "POST",
        });
      }

      await fetchInvoices();
    } catch (err) {
      setError(err.message || "Failed to update invoice");
    }
  };

  return (
    <Page title="Billing" note="Payments and invoices across all tenants.">
      {error && <p>{error}</p>}

      {loading ? (
        <p>Loading invoices...</p>
      ) : invoices.length === 0 ? (
        <p>No invoices found.</p>
      ) : (
        <div className="db-scroll">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Invoice</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.tenant?.name || "Unknown"}</td>
                  <td>{invoice.number}</td>
                  <td>{invoice.currency} {invoice.amount}</td>
                  <td>
                    {invoice.issuedAt
                      ? new Date(invoice.issuedAt).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>{invoice.status}</td>
                  <td>
                    {invoice.status === "open" && (
                      <>
                        <button onClick={() => updateInvoice(invoice.id, "paid")}>
                          Mark Paid
                        </button>
                        <button onClick={() => updateInvoice(invoice.id, "void")}>
                          Void
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  );
}
