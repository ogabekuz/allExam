import bcrypt from 'bcrypt';

class Crypto {
    async encrypt(password) {
        const saltRounds = 10;
        return await bcrypt.hash(password, saltRounds);
    }

    async decrypt(password, hashedPassword) {
        return await bcrypt.compare(password, hashedPassword);
    }
}

export default new Crypto();