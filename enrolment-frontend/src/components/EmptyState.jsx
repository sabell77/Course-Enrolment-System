import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No items found', description = 'Try adjusting your search or check back later.' }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200 text-center w-full">
      <div className="bg-slate-100 p-4 rounded-full mb-4">
        <Inbox className="text-slate-400" size={32} />
      </div>
      <h3 className="text-base font-bold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm">{description}</p>
    </div>
  );
}