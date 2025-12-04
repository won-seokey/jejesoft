import Header from '@/components/Header';
import CalendarArea from '@/components/CalendarArea';
import StatusSidebar from '@/components/StatusSidebar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content area */}
          <div className="lg:col-span-2">
            <CalendarArea />
          </div>

          {/* Sidebar */}
          <div>
            <StatusSidebar />
          </div>
        </div>
      </main>
    </div>
  );
}
