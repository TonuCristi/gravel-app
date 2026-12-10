import { Injectable } from '@nestjs/common';
import { type Mailable } from '@nestjs/mail';

export interface ResetPasswordMailData {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}

@Injectable()
export class ResetPasswordMail implements Mailable<ResetPasswordMailData> {
  render(data: ResetPasswordMailData) {
    return {
      subject: 'Reset your Gravel password',
      template: 'reset-password',
      context: data,
    };
  }
}
