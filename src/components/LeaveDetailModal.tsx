import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface LeaveApplicant {
  name: string;
  email: string;
  reason: string | null;
}

interface LeaveDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: Date | null;
  applicants: LeaveApplicant[];
}

export function LeaveDetailModal({ isOpen, onClose, date, applicants }: LeaveDetailModalProps) {
  if (!date) return null; // Don't render if date is null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave Applicants on {date.toLocaleDateString()}</DialogTitle>
          <DialogDescription>
            {applicants.length > 0
              ? 'Here are the employees on leave for this day.'
              : 'No employees are on leave for this day.'}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {applicants.length > 0 ? (
            <ul className="list-disc pl-5 space-y-2">
              {applicants.map((applicant, index) => (
                <li key={index}>
                  <strong>{applicant.name}</strong> ({applicant.email})
                  {applicant.reason && (
                    <span className="ml-2 text-gray-500 text-sm"> - {applicant.reason}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">No one is on leave.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
