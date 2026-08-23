import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 w-full">
      <Loader2 className="animate-spin text-blue-600 mb-3" size={36} />
      <p className="text-sm font-semibold text-slate-500">{message}</p>
    </div>
  );
}