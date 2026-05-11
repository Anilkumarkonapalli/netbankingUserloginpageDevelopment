export interface User {
  id: string;
  fullName: string;
  email: string;
  accountNumber: string;
  passwordHash: string;
  createdAt: Date;
}

const users: User[] = [];

export const UserModel = {
  findByEmail: (email: string): User | undefined =>
    users.find((u) => u.email === email),

  create: (user: User): User => {
    users.push(user);
    return user;
  },
};