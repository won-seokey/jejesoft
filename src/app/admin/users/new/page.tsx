import { getTeams } from '@/lib/data';
import { UserForm } from '@/components/UserForm';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default async function NewUserPage() {
  const teams = await getTeams();

  return (
    <div className="p-8">
       <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Create New User</CardTitle>
          <CardDescription>
            Fill out the form below to add a new user to the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserForm teams={teams} />
        </CardContent>
      </Card>
    </div>
  );
}
