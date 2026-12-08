import { useState } from 'react'
import { useParams } from 'react-router-dom'
import './GroupSite.css'
import useGroupData from '../hooks/useGroupData';
import useGroupMembers from '../hooks/useGroupMembers';
import GroupHeader from '../components/group/GroupHeader';
import GroupNavigation from '../components/group/GroupNavigation';
import GroupReviews from '../components/group/GroupReviews';
import GroupMovieLists from '../components/group/GroupMovieLists';
import GroupMembers from '../components/group/GroupMembers';
import GroupManagement from '../components/group/GroupManagement';
import GroupChat from '../components/group/GroupChat';

function GroupSite({user}) {
    // Get the group ID from the URL.
    const { groupId } = useParams()
    const [activeSection, setActiveSection] = useState('home')
    const {group, loading, error, updateGroup, deleteGroup, transferOwnership, savingGroup, deleting} = useGroupData(groupId);
    const {members, removeMember, updateMemberRole, leaveGroup} = useGroupMembers(groupId);
    const isMember = members.some(member => member.id === user?.id);

    if (loading) {
        return (
            <div className="container py-4 text-center">
                <div className="spinner-border" role="status"/>
            </div>
        );
    }

    if (error) {
         return (
            <div className="container py-4">
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    return (
        <div className="container py-4 mt-5">
            <GroupHeader group={group} groupId={groupId} isMember={isMember}/>
            <GroupNavigation activeSection={activeSection} setActiveSection={setActiveSection} isMember={isMember}/>
            {activeSection === 'home' && isMember && (
                <GroupReviews groupId={groupId}/>
                )
            }
            {activeSection === 'lists' && isMember && (
                <GroupMovieLists groupId={groupId}/>
                )
            }
            {activeSection === 'members' && (
                <GroupMembers 
                members={members} 
                user={user} 
                group={group} 
                removeMember={removeMember}
                updateMemberRole={updateMemberRole}
                transferOwnership={transferOwnership}
                leaveGroup={leaveGroup}/>
                )
            }
            {activeSection === 'chat' && isMember && (
                <GroupChat groupId={groupId} user={user} members={members} group={group}/>
                )
            }
            {activeSection === 'management' && isMember && (
                <GroupManagement
                        group={group}
                        updateGroup={updateGroup}
                        deleteGroup={deleteGroup}
                        saving={savingGroup}
                        deleting={deleting}
                        groupId={groupId}
                />
                )
            }
        </div>
    );
}

export default GroupSite;