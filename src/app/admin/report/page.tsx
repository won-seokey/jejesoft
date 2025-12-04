import { getAttendanceReport } from '@/lib/data';
import { ReportTable } from '@/components/ReportTable';
import { Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function ReportSkeleton() {
  return <div>Loading report...</div>;
}

export default async function ReportPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const from = searchParams?.from ? new Date(searchParams.from as string) : new Date(new Date().setDate(new Date().getDate() - 30));
  const to = searchParams?.to ? new Date(searchParams.to as string) : new Date();

  const reportData = await getAttendanceReport(from, to);

  return (
    <div className="p-8">
      <Card>
        <CardHeader>
          <CardTitle>Attendance Report</CardTitle>
          <CardDescription>
            Summary of employee attendance records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<ReportSkeleton />}>
            <ReportTable data={reportData} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
