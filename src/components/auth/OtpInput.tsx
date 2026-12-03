interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

export function OtpInput({ value, onChange, disabled, hasError }: OtpInputProps) {
  return (
    <div className="space-y-2">
      <label htmlFor="email-verification-code" className="block text-sm font-semibold">
        Verification code
      </label>
      <input
        id="email-verification-code"
        name="verification-code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        spellCheck={false}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value.replace(/[\s-]/g, ""))}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? "verification-hint verification-error" : "verification-hint"}
        className={`h-14 w-full rounded-xl border px-3 text-center font-mono font-semibold tracking-[0.12em] text-xl
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#711e34]
          ${hasError ? "border-rose-600 bg-rose-50 text-rose-950" : "border-[#bca899] bg-white text-[#2d1920]"}`}
      />
      <p id="verification-hint" className="text-sm text-[#66545a]">
        Type or paste the full code from your latest email.
      </p>
    </div>
  );
}
