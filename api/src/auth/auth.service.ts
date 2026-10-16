import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private readonly adminUsername = process.env.ADMIN_USERNAME || 'admin';
  private readonly adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  constructor(private jwt: JwtService) {}

  login(username: string, password: string) {
    if (username !== this.adminUsername || password !== this.adminPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }
    /* sign() builds all 3 parts:

header: { "alg": "HS256", "typ": "JWT" }
payload: { sub, role, iat } (+ exp if you set expiresIn)
signature: hash of header + payload using JWT_SECRET */
    const token = this.jwt.sign({ sub: 'admin', role: 'ADMIN' });
    return { accessToken: token };
  }
  
 
}
