import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Download, AlertTriangle } from 'lucide-react';

interface CustomRequestsPageProps {
  onNavigate: (path: string) => void;
}

interface ReceiptData {
  referenceId: string;
  receivedAt: string;
  notice: string;
  specification: Record<string, unknown>;
}

const CATEGORIES = [
  'Research & Knowledge Synthesis',
  'Document Extraction & Triage',
  'Business Operations & Reporting',
  'Developer & Edge Automation',
  'Content & Editorial Pipelines',
];

export function CustomRequestsPage({ onNavigate }: CustomRequestsPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [workflowTitle, setWorkflowTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [problemStatement, setProblemStatement] = useState('');
  const [expectedOutputs, setExpectedOutputs] = useState('');
  const [privacyConstraints, setPrivacyConstraints] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/custom-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organization,
          workflowTitle,
          category,
          problemStatement,
          expectedOutputs,
          privacyConstraints,
        }),
      });
      const data = (await response.json()) as Partial<ReceiptData> & { error?: string };
      if (!response.ok || !data.referenceId) {
        setError(data.error || 'Could not validate your request. Please check your entries.');
        return;
      }
      setReceipt(data as ReceiptData);
    } catch {
      setError('Network error submitting request. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadSpec = () => {
    if (!receipt) return;
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.referenceId.toLowerCase()}-spec.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <p className="text-sm font-medium text-cyan-300">Custom Agent Requests</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Specify a Custom AI Agent Workflow
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          Need a specialized assistant tailored to your workflow? Validate your specification below for free—no
          billing or personal data retention required—or design one live with the Custom Workflow Agent.
        </p>
      </div>

      {receipt ? (
        <div className="surface-card rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-white">
                Specification Validated · {receipt.referenceId}
              </h2>
              <p className="text-sm text-slate-300">{receipt.notice}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={downloadSpec}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download Specification JSON</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/workspace/custom-workflow')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-[#070E1D] px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500 transition-colors"
            >
              <span>Prototype in Custom Workflow Agent</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="inline-flex min-h-[42px] items-center px-3 py-2 text-sm text-slate-400 hover:text-white"
            >
              Submit Another
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="surface-card rounded-xl p-6 sm:p-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="req-name" className="block text-xs font-medium text-slate-300">
                Your Name *
              </label>
              <input
                id="req-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Asha Rao"
                className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="req-email" className="block text-xs font-medium text-slate-300">
                Email (Optional — for your specification record only)
              </label>
              <input
                id="req-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="req-title" className="block text-xs font-medium text-slate-300">
                Proposed Agent / Workflow Title *
              </label>
              <input
                id="req-title"
                type="text"
                required
                value={workflowTitle}
                onChange={(e) => setWorkflowTitle(e.target.value)}
                placeholder="e.g., Vendor Policy Clause Checker"
                className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="req-category" className="block text-xs font-medium text-slate-300">
                Workflow Category *
              </label>
              <select
                id="req-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-org" className="block text-xs font-medium text-slate-300">
              Organization or Context (Optional)
            </label>
            <input
              id="req-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="e.g., Open-source research group"
              className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-problem" className="block text-xs font-medium text-slate-300">
              Problem Statement &amp; Inputs * (minimum 20 characters)
            </label>
            <textarea
              id="req-problem"
              rows={4}
              required
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="Describe the workflow bottleneck, input formats, and constraints..."
              className="w-full rounded-lg border border-slate-800 bg-[#060B17] p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-outputs" className="block text-xs font-medium text-slate-300">
              Expected Structured Outputs * (minimum 10 characters)
            </label>
            <textarea
              id="req-outputs"
              rows={3}
              required
              value={expectedOutputs}
              onChange={(e) => setExpectedOutputs(e.target.value)}
              placeholder="e.g., Markdown summary table, JSON schema, or checklist..."
              className="w-full rounded-lg border border-slate-800 bg-[#060B17] p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="req-privacy" className="block text-xs font-medium text-slate-300">
              Safety &amp; Privacy Guardrails (Optional)
            </label>
            <input
              id="req-privacy"
              type="text"
              value={privacyConstraints}
              onChange={(e) => setPrivacyConstraints(e.target.value)}
              placeholder="e.g., No PII retention, untrusted input isolation"
              className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-slate-400">
              Free specification validator · Zero server-side PII persistence
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
            >
              <span>{submitting ? 'Validating...' : 'Validate & Generate Spec'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
