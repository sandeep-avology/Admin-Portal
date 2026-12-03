type ApiStateProps = {
  loading: boolean;
  error: string | null;
};

export default function ApiState({ loading, error }: ApiStateProps) {
  if (loading) {
    return (
      <p
        className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600"
        role="status"
      >
        Loading data from DummyJSON...
      </p>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
        {error}
      </p>
    );
  }

  return null;
}
