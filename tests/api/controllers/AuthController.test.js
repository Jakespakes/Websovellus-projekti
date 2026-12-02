import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mockataan service-kerros.
vi.mock('../../../api/services/authService.js', () => ({
    createUser: vi.fn()
    })
);

import { createUser } from '../../../api/services/authService.js';
import { register } from '../../../api/controllers/AuthController.js';

describe('register', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('Luo käyttäjän ja palauttaa 201', async () => {
        const user = {id: 1, username: 'testaaja', email: 'testi@test.fi'};
        createUser.mockResolvedValue(user);
        
        const req = {body: { username: 'testaaja', email: 'testi@test.fi', password: 'Salasana123!'}};
        const res = {status: vi.fn().mockReturnThis(), json: vi.fn()};
        const next = vi.fn();
        
        await register(req, res, next);

        expect(createUser).toHaveBeenCalledWith('testaaja', 'testi@test.fi', 'Salasana123!');
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({message:'Käyttäjä luotu', user});
        expect(next).not.toHaveBeenCalled();});

    it('Välittää virheet eteenpäin', async () => {
        const error = new Error('Sähköpostiosoite on jo käytössä');
        createUser.mockRejectedValue(error);

        const req = { body: {username: 'testaaja', email: 'testi@test.fi', password: 'Salasana123!'}};
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn()};
        const next = vi.fn();

        await register(req, res, next);

        expect(next).toHaveBeenCalledWith(error);
    });
});