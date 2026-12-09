import axios from 'axios';

export default function useUserProfile() {

  async function updateProfile(username, email) {
    const response = await axios.patch('/api/auth/profile',
      {
        username,
        email
      },
      {
        withCredentials: true
      }
    );

    return response.data;
  }

  async function changePassword(currentPassword,newPassword) {
    const response = await axios.patch('/api/auth/change-password',
      {
        currentPassword,
        newPassword
      },
      {
        withCredentials: true
      }
    );

    return response.data;
  }

  async function deleteAccount() {
    const response = await axios.delete('/api/auth/profile',
      {
        withCredentials: true
      }
    );

    return response.data;
  }

  return {
    updateProfile,
    changePassword,
    deleteAccount
  };
}