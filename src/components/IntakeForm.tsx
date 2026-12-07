"use client";

import { useState, useEffect, useCallback } from "react";
import { z } from "zod";
import { Button } from "./Button";
import { FieldInput } from "./FieldInput";
import { FieldSelect } from "./FieldSelect";
import { FieldCheckbox } from "./FieldCheckbox";
import { ReviewStateIndicator } from "./ReviewStateIndicator";
import { EscalationBanner } from "./EscalationBanner";
import { ConsentModal, ConsentRecord } from "./ConsentModal";

export interface FormField {
  name: string;
  label: string;
  type: "text" | "email" | "number" | "date" | "select" | "checkbox" | "textarea";
  required?: boolean;
  placeholder?: string;
  hint?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: z.ZodSchema;
  dependsOn?: { field: string; value: string };
}

export interface FormStep {
  id: string;
  title: string;
  fields: FormField[];
}

export interface IntakeFormProps {
  steps: FormStep[];
  initialData?: Record<string, unknown>;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  onSaveDraft?: (data: Record<string, unknown>) => void;
  consentConfig?: {
    version: string;
    content: React.ReactNode;
    required: boolean;
  };
  saveDraftKey?: string;
  loading?: boolean;
}

const STORAGE_KEY = "intake-form-draft";

export function IntakeForm({
  steps,
  initialData = {},
  onSubmit,
  onSaveDraft,
  consentConfig,
  saveDraftKey = STORAGE_KEY,
  loading = false,
}: IntakeFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, unknown>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(saveDraftKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFormData((prev) => ({ ...prev, ...parsed.data }));
        setCurrentStep(parsed.step || 0);
      } catch {
        // ignore corrupt data
      }
    }
  }, [saveDraftKey]);

  const saveDraft = useCallback(() => {
    const draft = { data: formData, step: currentStep, timestamp: Date.now() };
    localStorage.setItem(saveDraftKey, JSON.stringify(draft));
    onSaveDraft?.(formData);
  }, [formData, currentStep, saveDraftKey, onSaveDraft]);

  useEffect(() => {
    const timer = setTimeout(saveDraft, 1000);
    return () => clearTimeout(timer);
  }, [formData, saveDraft]);

  const validateField = (field: FormField, value: unknown): string | null => {
    if (
      field.required &&
      (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0))
    ) {
      return `${field.label} is required`;
    }
    if (field.validation && value !== undefined && value !== null && value !== "") {
      const result = field.validation.safeParse(value);
      if (!result.success) {
        return result.error.errors[0]?.message || "Invalid value";
      }
    }
    return null;
  };

  const collectStepErrors = (stepIndex: number): Record<string, string> => {
    const step = steps[stepIndex];
    const stepErrors: Record<string, string> = {};
    if (!step) return stepErrors;

    step.fields.forEach((field) => {
      if (field.dependsOn) {
        const depValue = formData[field.dependsOn.field];
        if (depValue !== field.dependsOn.value) return;
      }
      const error = validateField(field, formData[field.name]);
      if (error) stepErrors[field.name] = error;
    });

    return stepErrors;
  };

  const validateStep = (stepIndex: number): boolean => Object.keys(collectStepErrors(stepIndex)).length === 0;

  const handleChange = (name: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
    const field = steps.flatMap((s) => s.fields).find((f) => f.name === name);
    if (field) {
      const error = validateField(field, value);
      setErrors((prev) => ({ ...prev, [name]: error || "" }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const field = steps.flatMap((s) => s.fields).find((f) => f.name === name);
    if (field) {
      const error = validateField(field, formData[name]);
      setErrors((prev) => ({ ...prev, [name]: error || "" }));
    }
  };

  const canProceed = validateStep(currentStep);

  const handleNext = () => {
    const stepErrors = collectStepErrors(currentStep);
    if (Object.keys(stepErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrors }));
      return;
    }
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else if (consentConfig && !submitted) {
      setShowConsent(true);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const submitForm = async (consentGiven: boolean) => {
    if (!validateStep(currentStep)) return;
    setSubmitError(null);
    try {
      await onSubmit({ ...formData, consentGiven });
      setSubmitted(true);
      localStorage.removeItem(saveDraftKey);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Submission failed");
    }
  };

  const handleSubmit = () => {
    if (!validateStep(currentStep)) return;
    const consentGiven = consentRecords.some((r) => r.accepted && !r.withdrawnAt);
    if (consentConfig?.required && !consentGiven) {
      setShowConsent(true);
      return;
    }
    submitForm(consentGiven);
  };

  const handleConsentSubmit = (accepted: boolean) => {
    const newRecord: ConsentRecord = {
      id: crypto.randomUUID(),
      version: consentConfig!.version,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      accepted,
      withdrawnAt: accepted ? undefined : new Date().toISOString(),
    };
    setConsentRecords((prev) => [...prev, newRecord]);
    setShowConsent(false);
    if (accepted && currentStep === steps.length - 1) {
      submitForm(true);
    }
  };

  const currentStepData = steps[currentStep];
  const visibleFields = currentStepData.fields.filter((field) => {
    if (!field.dependsOn) return true;
    return formData[field.dependsOn.field] === field.dependsOn.value;
  });

  if (submitted) {
    return (
      <div style={{ padding: "var(--spacing-8)", textAlign: "center" }}>
        <ReviewStateIndicator state="approved" size="lg" label="Submitted Successfully" />
        <p
          style={{
            marginTop: "var(--spacing-4)",
            fontSize: "var(--font-size-body-lg)",
            color: "var(--color-text-secondary)",
          }}
        >
          Your intake form has been submitted. Reference: {String(formData.referenceId ?? "N/A")}
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "720px", margin: "0 auto" }}>
      {submitError && (
        <EscalationBanner
          message={submitError}
          priority="high"
          onDismiss={() => setSubmitError(null)}
          onEscalate={() => setShowConsent(true)}
          dismissible
        />
      )}

      <nav aria-label="Form progress" style={{ marginBottom: "var(--spacing-8)" }}>
        <ol style={{ display: "flex", gap: "var(--spacing-4)", listStyle: "none", padding: 0, margin: 0 }}>
          {steps.map((step, index) => (
            <li
              key={step.id}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "var(--spacing-2)",
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "var(--radius-full)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 600,
                  fontSize: "var(--font-size-body-sm)",
                  background:
                    index < currentStep
                      ? "var(--color-semantic-success)"
                      : index === currentStep
                        ? "var(--color-brand-primary)"
                        : "var(--color-surface-secondary)",
                  color: index <= currentStep ? "var(--color-text-inverse)" : "var(--color-text-tertiary)",
                  border: "2px solid",
                  borderColor: index <= currentStep ? "transparent" : "var(--color-border-primary)",
                  transition: "all var(--transition-normal)",
                }}
                aria-current={index === currentStep ? "step" : undefined}
              >
                {index < currentStep ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                style={{
                  fontSize: "var(--font-size-caption)",
                  fontWeight: index === currentStep ? 600 : 400,
                  color: index <= currentStep ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
                  textAlign: "center",
                }}
              >
                {step.title}
              </span>
              {index < steps.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: "2px",
                    background: index < currentStep ? "var(--color-semantic-success)" : "var(--color-border-primary)",
                    marginTop: "14px",
                  }}
                  aria-hidden="true"
                />
              )}
            </li>
          ))}
        </ol>
      </nav>

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <section aria-labelledby={`step-${currentStepData.id}-heading`}>
          <h2
            id={`step-${currentStepData.id}-heading`}
            style={{ fontSize: "var(--font-size-h3)", marginBottom: "var(--spacing-6)" }}
          >
            {currentStepData.title}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-5)" }}>
            {visibleFields.map((field) => {
              const error = touched[field.name] ? errors[field.name] : undefined;
              const fieldValue = formData[field.name];
              const fieldProps = {
                name: field.name,
                label: field.label,
                required: field.required,
                placeholder: field.placeholder,
                hint: field.hint,
                error,
                disabled: loading,
                value: fieldValue,
                onChange: (v: unknown) => handleChange(field.name, v),
                onBlur: () => handleBlur(field.name),
              };

              switch (field.type) {
                case "select":
                  return (
                    <FieldSelect
                      key={field.name}
                      {...fieldProps}
                      options={field.options || []}
                      value={typeof fieldValue === "string" ? fieldValue : undefined}
                    />
                  );
                case "checkbox":
                  return (
                    <FieldCheckbox
                      key={field.name}
                      {...fieldProps}
                      value={undefined}
                      checked={formData[field.name] as boolean}
                      onChange={(v: boolean) => handleChange(field.name, v)}
                    />
                  );
                case "textarea":
                  return (
                    <div key={field.name} style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
                      {field.label && (
                        <label
                          htmlFor={field.name}
                          style={{
                            fontSize: "var(--font-size-body-sm)",
                            fontWeight: 500,
                            color: "var(--color-text-primary)",
                          }}
                        >
                          {field.label}
                          {field.required && (
                            <span
                              style={{ color: "var(--color-semantic-error)", marginLeft: "var(--spacing-1)" }}
                              aria-hidden="true"
                            >
                              *
                            </span>
                          )}
                        </label>
                      )}
                      <textarea
                        id={field.name}
                        name={field.name}
                        placeholder={field.placeholder}
                        required={field.required}
                        disabled={loading}
                        value={(formData[field.name] as string) || ""}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        aria-invalid={error ? "true" : "false"}
                        aria-describedby={error ? `${field.name}-error` : field.hint ? `${field.name}-hint` : undefined}
                        style={{
                          padding: "var(--spacing-3) var(--spacing-4)",
                          fontSize: "var(--font-size-body)",
                          fontFamily: "inherit",
                          lineHeight: "var(--line-height-body)",
                          border: "1px solid",
                          borderColor: error ? "var(--color-border-error)" : "var(--color-border-primary)",
                          borderRadius: "var(--radius-md)",
                          background: "var(--color-surface-primary)",
                          color: "var(--color-text-primary)",
                          width: "100%",
                          minHeight: "100px",
                          resize: "vertical",
                          boxSizing: "border-box",
                        }}
                      />
                      {error && (
                        <span
                          id={`${field.name}-error`}
                          role="alert"
                          style={{ fontSize: "var(--font-size-body-sm)", color: "var(--color-semantic-error)" }}
                        >
                          {error}
                        </span>
                      )}
                      {field.hint && !error && (
                        <span
                          id={`${field.name}-hint`}
                          style={{ fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}
                        >
                          {field.hint}
                        </span>
                      )}
                    </div>
                  );
                default:
                  return (
                    <FieldInput
                      key={field.name}
                      type={field.type}
                      {...fieldProps}
                      value={
                        typeof fieldValue === "string" || typeof fieldValue === "number"
                          ? String(fieldValue)
                          : undefined
                      }
                    />
                  );
              }
            })}
          </div>
        </section>

        <div
          style={{
            display: "flex",
            gap: "var(--spacing-3)",
            marginTop: "var(--spacing-8)",
            justifyContent: "flex-end",
          }}
        >
          {currentStep > 0 && (
            <Button variant="secondary" type="button" onClick={handleBack} disabled={loading}>
              Back
            </Button>
          )}
          {currentStep < steps.length - 1 ? (
            <Button variant="primary" type="button" onClick={handleNext} disabled={loading || !canProceed}>
              Continue
            </Button>
          ) : (
            <Button variant="primary" type="button" onClick={handleNext} disabled={loading} loading={loading}>
              Submit
            </Button>
          )}
          <Button variant="ghost" type="button" onClick={saveDraft} disabled={loading}>
            Save Draft
          </Button>
        </div>
      </form>

      {consentConfig && (
        <ConsentModal
          isOpen={showConsent}
          onClose={() => setShowConsent(false)}
          onSubmit={handleConsentSubmit}
          title="Consent Required"
          content={consentConfig.content}
          version={consentConfig.version}
          requireExplicitAction={consentConfig.required}
          loading={loading}
        />
      )}
    </div>
  );
}
