# DID Authentication Flow

Ce document décrit comment utiliser les endpoints d'authentification DID pour l'application.

## Étape 1: Authentification initiale avec DID

La première étape consiste à authentifier l'utilisateur avec son DID et une preuve de possession.

```typescript
// Exemple de code frontend
const didAuth = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/did-auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        did: 'did:ion:123...abc', // Remplacer par le DID réel
        didProof: JSON.stringify({
          signature: 'signed_message', // Remplacer par la signature réelle
          key: 'publicKey' // Remplacer par la clé publique réelle
        })
      })
    });

    const data = await response.json();

    if (response.ok) {
      // Stocker le token d'accès temporaire
      localStorage.setItem('tempToken', data.accessToken);

      // Vérifier si c'est un utilisateur existant ou nouveau
      if (data.userId) {
        console.log('Utilisateur existant, mise à jour du profil');
      } else {
        console.log('Nouvel utilisateur, compléter le profil');
      }

      return data;
    } else {
      throw new Error(data.message || 'Erreur d\'authentification');
    }
  } catch (error) {
    console.error('Erreur d\'authentification DID:', error);
    throw error;
  }
};
```

## Étape 2: Compléter le profil

Une fois l'utilisateur authentifié avec son DID, vous pouvez compléter son profil:

```typescript
const completeProfile = async (did, profileData) => {
  try {
    const token = localStorage.getItem('tempToken');

    if (!token) {
      throw new Error('Authentification requise');
    }

    const response = await fetch(`http://localhost:3000/api/auth/complete-profile/${did}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        dateOfBirth: profileData.dateOfBirth,
        placeOfBirth: profileData.placeOfBirth,
        motherName: profileData.motherName,
        fatherName: profileData.fatherName,
        familyRole: profileData.familyRole,
        // Vous pouvez envoyer les paramètres de confidentialité de deux façons:

        // Option 1: Structure imbriquée (comme dans le frontend)
        privacySettings: {
          publicTree: profileData.privacySettings.publicTree,
          shareData: profileData.privacySettings.shareData
        }

        // Option 2: Structure plate
        /*
        publicTree: profileData.privacySettings.publicTree,
        shareData: profileData.privacySettings.shareData
        */
      })
    });

    const data = await response.json();

    if (response.ok) {
      // Stocker les tokens définitifs
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.removeItem('tempToken'); // Supprimer le token temporaire

      return data;
    } else {
      throw new Error(data.message || 'Erreur lors de la complétion du profil');
    }
  } catch (error) {
    console.error('Erreur lors de la complétion du profil:', error);
    throw error;
  }
};
```

## Exemple d'utilisation complet

```typescript
// Exemple d'utilisation des deux étapes
const registerUser = async (didInfo, profileData) => {
  try {
    // Étape 1: Authentification DID
    const authResult = await didAuth(didInfo);

    // Étape 2: Compléter le profil
    const completeResult = await completeProfile(authResult.did, profileData);

    console.log('Inscription réussie!', completeResult);
    return completeResult;
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    throw error;
  }
};

// Exemple d'appel
registerUser(
  {
    did: 'did:ion:123...abc',
    didProof: '{"signature":"signed_message","key":"publicKey"}'
  },
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    dateOfBirth: '1990-01-01',
    placeOfBirth: 'New York',
    motherName: 'Jane Doe',
    fatherName: 'Jack Doe',
    familyRole: 'parent',
    privacySettings: {
      publicTree: false,
      shareData: false
    }
  }
);
```