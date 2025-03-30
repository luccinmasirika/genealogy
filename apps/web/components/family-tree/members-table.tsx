import { useState } from 'react';
import type { FamilyMember, FamilyRelationship } from '@/lib/utils/family-relations';
import { FiUser, FiCalendar, FiUsers, FiEye, FiSearch, FiFilter } from 'react-icons/fi';

interface MembersTableProps {
  members: FamilyMember[];
  relationships: FamilyRelationship[];
  familyName: string;
  onViewMember?: (member: FamilyMember) => void;
}

export function MembersTable({
  members,
  relationships,
  familyName,
  onViewMember
}: MembersTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<string | null>(null);

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         member.lastName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGender = !selectedGender || member.gender === selectedGender;
    return matchesSearch && matchesGender;
  });

  if (members.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-white/5 rounded-lg border border-white/10 p-8">
          <FiUsers className="w-12 h-12 mx-auto text-white/20 mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No Family Members Yet</h3>
          <p className="text-white/60">
            Start building your family tree by adding your first family member.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">{familyName}</h2>
      </div>

      {/* Search and Filter Section */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
          <input
            type="text"
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <FiFilter className="text-white/40" />
          <select
            value={selectedGender || ''}
            onChange={(e) => setSelectedGender(e.target.value || null)}
            className="bg-white/5 border border-white/10 rounded-lg text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* Members Count */}
      <div className="text-sm text-white/60">
        Showing {filteredMembers.length} of {members.length} members
      </div>

      {/* Table */}
      <div className="bg-white/5 rounded-lg border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-gray-400">
            <thead className="text-xs uppercase bg-indigo-500/20 border-b border-indigo-500/30">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                      <FiUser className="w-4 h-4 text-indigo-300" />
                    </div>
                    <span className="text-white text-sm tracking-wider">Name</span>
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                      <FiCalendar className="w-4 h-4 text-indigo-300" />
                    </div>
                    <span className="text-white text-sm tracking-wider">Date of Birth</span>
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                      <FiUsers className="w-4 h-4 text-indigo-300" />
                    </div>
                    <span className="text-white text-sm tracking-wider">Relationship</span>
                  </div>
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                      <FiUsers className="w-4 h-4 text-indigo-300" />
                    </div>
                    <span className="text-white text-sm tracking-wider">Actions</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredMembers.map((member) => {
                const relationship = relationships.find(
                  rel => rel.toDid === member.did
                )?.type || 'unknown';

                return (
                  <tr
                    key={member.did}
                    className="bg-white/5 hover:bg-white/10 transition-colors duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white font-medium">
                              {member.firstName[0]}{member.lastName[0]}
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="font-medium text-white">
                            {member.firstName} {member.lastName}
                          </div>
                          <div className="text-xs text-white/60">
                            {member.gender.charAt(0).toUpperCase() + member.gender.slice(1)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <FiCalendar className="w-4 h-4 text-white/40" />
                        <span className="text-white/80">
                          {new Date(member.dateOfBirth).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <FiUsers className="w-4 h-4 text-white/40" />
                        <span className="px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-medium">
                          {relationship.charAt(0).toUpperCase() + relationship.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {onViewMember && (
                        <button
                          onClick={() => onViewMember(member)}
                          className="p-2 rounded-lg hover:bg-indigo-500/20 transition-colors duration-200 group"
                          title="View member details"
                          >
                            <FiEye className="w-4 h-4 text-white/60 hover:text-white" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}