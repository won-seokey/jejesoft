'use client';

import { useState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createUser } from '@/lib/actions';
import { getTeams } from '@/lib/data';

interface Team {
  id: number;
  name: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" aria-disabled={pending}>
      {pending ? 'Registering...' : 'Register Employee'}
    </Button>
  );
}

export function UserRegistrationForm() {
  const [message, setMessage] = useState('');
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeams = async () => {
      const fetchedTeams = await getTeams();
      setTeams(fetchedTeams);
      if (fetchedTeams.length > 0) {
        setSelectedTeamId(String(fetchedTeams[0].id));
      }
    };
    fetchTeams();
  }, []);

  const handleSubmit = async (formData: FormData) => {
    // Manually append selectedTeamId and selectedRole
    if (selectedTeamId) {
      formData.append('teamId', selectedTeamId);
    } else {
      formData.delete('teamId'); // Ensure it's not sent if null
    }
    formData.append('role', selectedRole); // Append the selected role

    const result = await createUser(formData);
    if (result?.error) {
      setMessage(`Error: ${result.error}`);
    } else if (result?.message) {
      setMessage(result.message);
      // Optionally clear form or redirect
    }
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      {message && <p className="text-sm text-red-500">{message}</p>}
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" type="text" required />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      <div>
        <Label htmlFor="role">Role</Label>
        <Select onValueChange={setSelectedRole} value={selectedRole}>
          <SelectTrigger>
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USER">User</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="teamId">Team</Label>
        <Select onValueChange={setSelectedTeamId} value={selectedTeamId || ''}>
          <SelectTrigger>
            <SelectValue placeholder="Select a team" />
          </SelectTrigger>
          <SelectContent>
            {teams.map((team) => (
              <SelectItem key={team.id} value={String(team.id)}>
                {team.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <SubmitButton />
    </form>
  );
}
