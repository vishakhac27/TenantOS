
import { useEffect, useState } from "react";
import { Page } from "../../components/common/ui";
import {
  getBranding,
  updateBranding as saveBranding,
} from "../../services/brandingService";
import { useBranding } from "../../contexts/brandingContext";
import "./Branding.css";

const defaultBranding = {
  companyName: "",
  logoUrl: "",
  primaryColor: "#2563eb",
  secondaryColor: "#1e293b",
};

export default function Branding() {
  const { updateBranding } = useBranding();

  const [form, setForm] = useState(defaultBranding);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadBranding = async () => {
      try {
        setLoading(true);
        const data = await getBranding();

        setForm({
          ...defaultBranding,
          ...data,
        });
      } catch (err) {
        setError(err.message || "Failed to load branding.");
      } finally {
        setLoading(false);
      }
    };

    loadBranding();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setSuccess(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess(false);

      const updated = await saveBranding({
        logoUrl: form.logoUrl,
        primaryColor: form.primaryColor,
        secondaryColor: form.secondaryColor,
      });

      setForm(updated);
      updateBranding(updated);
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Failed to save branding.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Page title="Branding Studio" note="Customize your company identity.">
        <div className="branding-loading">Loading branding settings...</div>
      </Page>
    );
  }

  return (
    <Page
      title="Branding Studio"
      note="Customize your workspace identity and make it your own."
    >
      <div className="branding-page">

        <div className="branding-intro">
          <div>
            <span className="branding-eyebrow">WORKSPACE CUSTOMIZATION</span>
            <h2>Make your workspace yours.</h2>
            <p>
              Personalize your company logo and brand colors.
              Your changes will appear across your workspace.
            </p>
          </div>

          <div className="branding-intro-icon">✦</div>
        </div>

        <form onSubmit={handleSave}>
          <div className="branding-grid">

            {/* Company Identity */}

            <section className="branding-card">
              <div className="branding-card-heading">
                <div className="branding-icon">◈</div>
                <div>
                  <h3>Company Identity</h3>
                  <p>Your workspace's visual identity.</p>
                </div>
              </div>

              <div className="branding-field">
                <label>Company Name</label>
                <input
                  type="text"
                  value={form.companyName}
                  disabled
                />
                <small>Company name is managed by your tenant settings.</small>
              </div>

              <div className="branding-field">
                <label>Company Logo URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={form.logoUrl}
                  onChange={(e) =>
                    handleChange("logoUrl", e.target.value)
                  }
                />
                <small>Paste a publicly accessible image URL.</small>
              </div>

              <div className="branding-logo-preview">
                <span>LOGO PREVIEW</span>

                <div className="branding-logo-box">
                  {form.logoUrl ? (
                    <img
                      src={form.logoUrl}
                      alt="Company logo preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <strong>
                      {(form.companyName || "T").charAt(0).toUpperCase()}
                    </strong>
                  )}
                </div>

                <p>{form.companyName || "Your Company"}</p>
              </div>
            </section>

            {/* Brand Colors */}

            <section className="branding-card">
              <div className="branding-card-heading">
                <div className="branding-icon">◉</div>
                <div>
                  <h3>Brand Colors</h3>
                  <p>Choose colors that represent your brand.</p>
                </div>
              </div>

              <div className="branding-color-field">
                <div>
                  <label>Primary Color</label>
                  <p>Main buttons and active navigation.</p>
                </div>

                <div className="branding-color-controls">
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) =>
                      handleChange("primaryColor", e.target.value)
                    }
                  />

                  <input
                    type="text"
                    value={form.primaryColor}
                    maxLength={7}
                    pattern="^#[0-9A-Fa-f]{6}$"
                    onChange={(e) =>
                      handleChange("primaryColor", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="branding-color-field">
                <div>
                  <label>Secondary Color</label>
                  <p>Sidebar and secondary elements.</p>
                </div>

                <div className="branding-color-controls">
                  <input
                    type="color"
                    value={/^#[0-9A-Fa-f]{6}$/.test(form.secondaryColor)
                      ? form.secondaryColor
                      : "#1e293b"}
                    onChange={(e) =>
                      handleChange("secondaryColor", e.target.value)
                    }
                  />

                  <input
                    type="text"
                    value={form.secondaryColor}
                    maxLength={7}
                    pattern="^#[0-9A-Fa-f]{6}$"
                    onChange={(e) =>
                      handleChange("secondaryColor", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="branding-color-note">
                <span>✦</span>
                Use hexadecimal color codes, such as #2563eb.
              </div>
            </section>

            {/* Live Preview */}

            <section className="branding-card branding-preview-card">
              <div className="branding-card-heading">
                <div className="branding-icon">▣</div>
                <div>
                  <h3>Live Preview</h3>
                  <p>See how your workspace branding looks.</p>
                </div>
              </div>

              <div
                className="branding-live-preview"
                style={{
                  "--preview-primary": /^#[0-9A-Fa-f]{6}$/.test(form.primaryColor)
                    ? form.primaryColor
                    : "#2563eb",
                  "--preview-secondary": /^#[0-9A-Fa-f]{6}$/.test(form.secondaryColor)
                    ? form.secondaryColor
                    : "#1e293b",
                }}
              >
                <div className="branding-preview-sidebar">
                  <div className="branding-preview-company">
                    <div className="branding-preview-logo">
                      {form.logoUrl ? (
                        <img
                          src={form.logoUrl}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        (form.companyName || "T").charAt(0).toUpperCase()
                      )}
                    </div>
                    <strong>{form.companyName || "Your Company"}</strong>
                  </div>

                  <div className="branding-preview-menu">
                    <div className="branding-preview-active">▦ Dashboard</div>
                    <div>♙ Users</div>
                    <div>⬡ Roles</div>
                    <div>⚙ Settings</div>
                  </div>
                </div>

                <div className="branding-preview-content">
                  <span>WORKSPACE OVERVIEW</span>
                  <h3>Welcome back!</h3>
                  <p>Your workspace, your identity.</p>

                  <button type="button">Get Started</button>

                  <div className="branding-preview-stats">
                    <div />
                    <div />
                    <div />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {error && (
            <div className="branding-message branding-error">
              {error}
            </div>
          )}

          {success && (
            <div className="branding-message branding-success">
              ✓ Your branding settings have been saved successfully!
            </div>
          )}

          <div className="branding-save-area">
            <p>Your changes will be applied to your workspace after saving.</p>

            <button
              type="submit"
              className="branding-save-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "✓ Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </Page>
  );
}
