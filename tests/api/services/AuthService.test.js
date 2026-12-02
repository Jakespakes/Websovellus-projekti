import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcrypt';

vi.mock('../../../api/models/userModel.js', () => ({
        findUserByEmail: vi.fn(),
        findUserByUsername: vi.fn(),
        createUserRecord: vi.fn()
    })
);

vi.mock('bcrypt', () => ({
    default: { hash: vi.fn()}})
);

import { findUserByEmail, findUserByUsername, createUserRecord} from '../../../api/models/userModel.js';

import { createUser } from '../../../api/services/authService.js';

describe('createUser', () => {
    beforeEach(() => { 
    vi.clearAllMocks();
        });
    it('creates a new user', async () => {
        findUserByEmail.mockResolvedValue(null);
        findUserByUsername.mockResolvedValue(null);
        bcrypt.hash.mockResolvedValue('hashedPassword');

        createUserRecord.mockResolvedValue({ id: 1, username: 'testaaja', email: 'testi@test.fi'});
            const user = await createUser('testaaja', 'testi@test.fi', 'Salasana123!');
            expect(user.id).toBe(1);
            expect(createUserRecord).toHaveBeenCalledOnce();
        });

    it('throws when email exists', async () => {
        findUserByEmail.mockResolvedValue({id: 1});
        await expect(createUser('testaaja', 'testi@test.fi', 'Salasana123!')).rejects.toThrow('Sähköpostiosoite on jo käytössä');
    });

    it('throws when username exists', async () => {
        findUserByEmail.mockResolvedValue(null);
        findUserByUsername.mockResolvedValue({id: 2});
        await expect(createUser('testaaja', 'testi@test.fi', 'Salasana123!')).rejects.toThrow('Käyttäjätunnus varattu');
    });
    
    it('rejects invalid email', async () => {
        await expect(createUser('testaaja', 'viallinen-sähköposti', 'Salasana123!')).rejects.toThrow('Virheellinen sähköpostiosoitteen muoto');
    });

    it('rejects weak password', async () => {
        await expect(createUser('testaaja', 'testi@test.fi', '1234')).rejects.toThrow('Salasanan tulee olla vähintään 8 merkkiä pitkä sekä sisältää ainakin yhden ison kirjaimen, yhden pienen kirjaimen, yhden numeron ja yhden erikoismerkin.');
    });

    }
);