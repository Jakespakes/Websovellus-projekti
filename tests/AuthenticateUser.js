import request from 'supertest';

export default async function AuthenticateUser({ app, authenticateUser, findUserById }) {
    const user = {
        id: 1,
        username: 'tester',
        email: 'test@email.com',
        role: 'user'
    };
    
    authenticateUser.mockResolvedValue(user);
    findUserById.mockResolvedValue(user);

    const agent = request.agent(app);
    await agent
        .post('/api/auth/login')
        .send({ email: 'test@email.com', password: 'asd123' })
        .expect(200);

    return agent;
}
