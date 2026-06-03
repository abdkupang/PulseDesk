import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(private readonly config: ConfigService) {
    super({
      clientID: config.get('oauth.github.clientId'),
      clientSecret: config.get('oauth.github.clientSecret'),
      callbackURL: config.get('oauth.github.callbackUrl'),
      scope: ['user:email'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any, done: any) {
    const user = {
      sub: profile.id,
      email: profile.emails?.[0]?.value || `${profile.username}@github.com`,
      name: profile.displayName || profile.username,
      picture: profile.photos?.[0]?.value,
      accessToken,
    };
    done(null, user);
  }
}
