import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Requires a valid access token. Protects routes across all modules. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
