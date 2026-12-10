import {
    createGroupWithMembers, 
    getAllGroups,
    searchGroups,
    getGroupsByUserId, 
    getOwnedGroupsByUserId, 
    deleteGroup, 
    getGroupByGroupId, 
    updateOwnedGroup, 
    createJoinRequest, 
    getJoinRequestsByGroupId, 
    getJoinRequestsById,
    getPendingJoinRequest,
    processJoinRequest,
    getGroupMembersByGroupId,
    removeMember,
    updateMemberRole,
    transferOwnership,
    getGroupMember
} from '../models/groupModel.js'

export async function createNewGroup(name, description, ownerId) {

    // Otetaan ylimääräiset välilyönnit pois ryhmän nimestä ja kuvauksesta
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    // Tarkistetaan, että ryhmän nimi on kelvollinen (esim. ei tyhjä ja vähintään 3 merkkiä pitkä)
    if (!trimmedName) {
        throw new Error('Anna kelvollinen ryhmän nimi');
    }
    if (trimmedName.length < 3) {
        throw new Error('Ryhmän nimessä täytyy olla vähintään 3 merkkiä');
    }

    return await createGroupWithMembers(trimmedName, trimmedDescription || null, ownerId);
}

export async function findGroups(searchTerm) {
  if (!searchTerm?.trim()) {
    return await getAllGroups();
  }
  return await searchGroups(searchTerm);
}

export async function getUserGroupsByUserId(userId) {
    if (!userId) {
        throw new Error('Käyttäjän tunnus (id) on pakollinen');
    }
    return await getGroupsByUserId(userId);
}

export async function getUsersOwnedGroups(userId) {
    if (!userId) {
        throw new Error('Käyttäjän tunnus (id) on pakollinen');
    }
    return await getOwnedGroupsByUserId(userId);
}

export async function editGroup(groupId, ownerId, name, description) {
    if (!name?.trim()) {
        const error = new Error('Ryhmän nimi on pakollinen');
        error.status = 400;
        throw error;
    }
    const group = await updateOwnedGroup(groupId, ownerId, name, description);
    
    if (!group) {
        const error = new Error('Ryhmää ei löydy tai käyttäjä ei ole ryhmän omistaja');
        error.status = 404;
        throw error;
    }
    return group;
}

export async function deleteOwnedGroup(groupId, userId) {
    if (!groupId) {
        throw new Error('Ryhmän tunnus (id) on pakollinen');
    }
    if (!userId) {
        throw new Error('Käyttäjän tunnus (id) on pakollinen');
    }
    const group = await getGroupByGroupId(groupId);
    if (!group) {
        const error = new Error('Ryhmää ei löydy');
        error.status = 404; // Not Found
        throw error;
    }
    if (group.owner_id !== userId) {
        const error = new Error('Et voi poistaa ryhmää, jota et omista');
        error.status = 403; // Forbidden
        throw error;
    }
    return await deleteGroup(groupId);
}

export async function sendJoinRequest(groupId, userId){
  const userGroups = await getGroupsByUserId(userId);
  const isMember = userGroups.find(group => group.id === Number(groupId));

  if (isMember){
    const error = new Error('Olet jo ryhmän jäsen');
    error.status = 409;
    throw error;
  }

  const existingRequest =await getPendingJoinRequest(groupId, userId);

  if (existingRequest) {
    const error = new Error('Olet jo lähettänyt liittymispyynnön tähän ryhmään');
    error.status = 409;
    throw error;
  }

  return await createJoinRequest(groupId, userId);
}

export async function getGroupJoinRequests(groupId, ownerId){
    const ownedGroups = await getOwnedGroupsByUserId(ownerId);
    const ownsGroup = ownedGroups.some(group => group.id === Number(groupId));

    if (!ownsGroup) {
        const error = new Error('Ainoastaan ryhmän omistaja voi nähdä liittymispyynnöt');
        error.status = 403;
        throw error;
    }

    return await getJoinRequestsByGroupId(groupId);
}

export async function handleJoinRequest(groupId, requestId, ownerId, status){
    if (!['approved', 'rejected'].includes(status)){
        const error = new Error('Liittymispyynnön täytyy olla hyväksytty tai hylätty');
        error.status = 400;
        throw error;
    }

    const ownedGroups = await getOwnedGroupsByUserId(ownerId);
    const ownsGroup = ownedGroups.some(group => group.id === Number(groupId));

    if (!ownsGroup){
        const error = new Error('Ainoastaan ryhmän omistaja voi käsitellä liittymispyyntöjä')
        error.status = 403;
        throw error;
    }

    const request = await getJoinRequestsById(requestId);

    if (!request) {
        const error = new Error('Liittymispyyntöä ei löytynyt');
        error.status = 404;
        throw error;
    }

    return await processJoinRequest(requestId, status);
}

export async function getGroupMembers(groupId){
    return await getGroupMembersByGroupId(groupId);
}

export async function removeGroupMember(groupId, userIdToRemove, currentUserId){
    const group = await getGroupByGroupId(groupId);

    if (!group) {
        const error = new Error('Ryhmää ei löytynyt');
        error.status = 404;
        throw error;
    }

    // Käyttäjä poistuu itse ryhmästä

    if (Number(currentUserId) === Number(userIdToRemove)) {

    if (group.owner_id === Number(currentUserId)) {
      const error = new Error('Ryhmän omistaja ei voi poistua ryhmästä. Siirrä ensin omistajuus toiselle jäsenelle.');
      error.status = 409;
      throw error;
    }

    return await removeMember(groupId, userIdToRemove);
    }

    const currentMember = await getGroupMember(groupId, currentUserId);

    if (!currentMember) {
        const error = new Error('Et ole ryhmän jäsen');
        error.status = 403;
        throw error;
    }

    const targetMember = await getGroupMember(groupId, userIdToRemove);

    if (!targetMember) {
        const error = new Error('Jäsentä ei löytynyt');
        error.status = 404;
        throw error;
    }

    const isOwner = group.owner_id === Number(currentUserId);

    const isAdmin = currentMember.role === 'admin';

    // Ei oikeuksia

    if (!isOwner && !isAdmin) {
        const error = new Error('Ei oikeuksia poistaa jäseniä');
        error.status = 403;
        throw error;
    }

    // Owneria ei voi poistaa

    if (Number(userIdToRemove) === group.owner_id) {
        const error = new Error('Ryhmän omistajaa ei voi poistaa ryhmästä');
        error.status = 409;
        throw error;
    }

    // Admin ei voi poistaa toista adminia

    if (isAdmin && !isOwner && targetMember.role === 'admin') {
        const error = new Error('Admin ei voi poistaa toista adminia');
        error.status = 403;
        throw error;
    }

    return await removeMember(groupId, userIdToRemove);
}

export async function changeMemberRole(groupId, userId, role, ownerId){

    if (!['member', 'admin'].includes(role)){
        const error = new Error('Virheellinen rooli');
        error.status = 400;
        throw error;
    }
    
    const ownedGroups = await getOwnedGroupsByUserId(ownerId);
    const group = ownedGroups.find(group => group.id === Number(groupId));

    // Tarkistetaan oikeus muuttaa rooleja
    if (!group) {
        const error = new Error('Vain ryhmän omistaja voi muuttaa rooleja');
        error.status = 403;
        throw error;
    }

    // Omistajan roolia ei voi muuttaa
    if (Number(userId) === group.owner_id){
        const error = new Error('Ryhmän omistajan roolia ei voi muuttaa');
        error.status = 409;
        throw error;
    }

    return await updateMemberRole(groupId, userId, role);
}

export async function getGroupById(groupId) {
    if (!groupId) {
        const error = new Error('Ryhmän tunnus on pakollinen');
        error.status = 400;
        throw error;
    }

    const group = await getGroupByGroupId(groupId);

    if (!group) {
        const error = new Error('Ryhmää ei löytynyt');
        error.status = 404;
        throw error;
    }

    return group;
}

export async function transferGroupOwnership(groupId, currentOwnerId, newOwnerId) {
    const group = await getGroupById(groupId);

    if (!group) {
        const error = new Error('Ryhmää ei löytynyt');
        error.status = 404;
        throw error;
    }

    if (group.owner_id !== currentOwnerId) {
        const error = new Error('Vain omistaja voi siirtää ryhmän omistajuuden toiselle');
        error.status = 403;
        throw error;
    }

    const member = await getGroupMember(groupId, newOwnerId);

    if (!member) {
        const error = new Error('Uuden omistajan täytyy olla ryhmän jäsen');
        error.status = 400;
        throw error;
    }

    return await transferOwnership(groupId, currentOwnerId, newOwnerId);
}