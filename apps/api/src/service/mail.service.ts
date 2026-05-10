import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private logger = new Logger('MailService');

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('MAIL_HOST', 'smtp.gmail.com'),
      port: this.configService.get('MAIL_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('MAIL_USER'),
        pass: this.configService.get('MAIL_PASS'),
      },
    });
    // Verify transporter connectivity at startup to surface SMTP config issues early
    this.transporter.verify()
      .then(() => this.logger.log('✅ SMTP transporter is ready'))
      .catch((err) => this.logger.error(`❌ SMTP transporter verification failed: ${err.message || err}`));
  }

  async sendOrderConfirmation(to: string, order: any) {
    const itemsHtml =
      order.items
        ?.map(
          (item: any) =>
            `<tr>
        <td style="padding:8px;border-bottom:1px solid #eee">${item.product?.name || 'Sản phẩm'}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${item.price?.toLocaleString()}đ</td>
      </tr>`,
        )
        .join('') || '';

    try {
      await this.transporter.sendMail({
        from: `"AMxStore" <${this.configService.get('MAIL_USER', 'noreply@amxstore.vn')}>`,
        to,
        subject: `✅ Xác nhận đơn hàng #${order._id.toString().slice(-8).toUpperCase()}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
            <div style="background:linear-gradient(135deg,#2563eb,#4f46e5);padding:30px;text-align:center;border-radius:12px 12px 0 0">
              <h1 style="color:white;margin:0">AMxStore</h1>
              <p style="color:rgba(255,255,255,0.8);margin:8px 0 0">Cảm ơn bạn đã đặt hàng!</p>
            </div>
            <div style="padding:30px;background:#fff;border:1px solid #eee;border-top:none">
              <h2 style="color:#1f2937">Đơn hàng #${order._id.toString().slice(-8).toUpperCase()}</h2>
              <p style="color:#6b7280">Ngày đặt: ${new Date().toLocaleDateString('vi-VN')}</p>

              <table style="width:100%;border-collapse:collapse;margin:20px 0">
                <thead>
                  <tr style="background:#f9fafb">
                    <th style="padding:8px;text-align:left">Sản phẩm</th>
                    <th style="padding:8px;text-align:center">SL</th>
                    <th style="padding:8px;text-align:right">Giá</th>
                  </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
              </table>

              <div style="border-top:2px solid #eee;padding-top:15px;margin-top:15px">
                <p style="display:flex;justify-content:space-between"><span>Phí vận chuyển:</span><span>${order.shipping_fee?.toLocaleString() || 0}đ</span></p>
                <p style="display:flex;justify-content:space-between;font-weight:bold;font-size:18px"><span>Tổng cộng:</span><span style="color:#2563eb">${order.total_amount?.toLocaleString()}đ</span></p>
              </div>

              <div style="background:#f9fafb;padding:15px;border-radius:8px;margin-top:20px">
                <h3 style="margin:0 0 8px;color:#1f2937">Địa chỉ giao hàng</h3>
                <p style="margin:0;color:#6b7280">${order.shipping_name || ''}<br>${order.shipping_phone || ''}<br>${order.shipping_address || ''}</p>
              </div>
            </div>
            <div style="padding:20px;text-align:center;background:#f9fafb;border-radius:0 0 12px 12px;border:1px solid #eee;border-top:none">
              <p style="color:#9ca3af;font-size:12px">© 2026 AMxStore Badminton. Mọi quyền được bảo lưu.</p>
            </div>
          </div>
        `,
      });
      this.logger.log(`📧 Email xác nhận đã gửi tới ${to}`);
    } catch (error) {
      this.logger.error(`❌ Lỗi gửi email: ${error}`);
    }
  }

  async sendShippingNotification(to: string, orderId: string) {
    try {
      await this.transporter.sendMail({
        from: `"AMxStore" <${this.configService.get('MAIL_USER', 'noreply@amxstore.vn')}>`,
        to,
        subject: `🚚 Đơn hàng #${orderId.slice(-8).toUpperCase()} đang được vận chuyển`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:30px">
            <h2>Đơn hàng đang trên đường đến bạn! 🎉</h2>
            <p>Mã đơn hàng: <strong>#${orderId.slice(-8).toUpperCase()}</strong></p>
            <p>Đơn hàng của bạn đã được giao cho đơn vị vận chuyển. Bạn sẽ nhận được hàng trong 2-5 ngày làm việc.</p>
            <p style="color:#9ca3af;font-size:12px">© 2026 AMxStore Badminton</p>
          </div>
        `,
      });
    } catch (error) {
      this.logger.error(`❌ Lỗi gửi email shipping: ${error}`);
    }
  }

  async sendResetCode(to: string, code: string) {
    try {
      await this.transporter.sendMail({
        from: `"AMxStore" <${this.configService.get('MAIL_USER', 'noreply@amxstore.vn')}>`,
        to,
        subject: `🔑 Mã xác nhận đặt lại mật khẩu của bạn`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:30px;background:#fff;border:1px solid #eee;border-radius:12px">
            <h2 style="color:#1f2937;text-align:center">Đặt lại mật khẩu</h2>
            <p style="color:#4b5563;text-align:center">Sử dụng mã dưới đây để đặt lại mật khẩu của bạn. Mã này sẽ hết hạn sau 10 phút.</p>
            <div style="background:#f3f4f6;padding:20px;border-radius:12px;text-align:center;margin:30px 0">
              <span style="font-size:32px;font-weight:bold;letter-spacing:5px;color:#2563eb">${code}</span>
            </div>
            <p style="color:#9ca3af;font-size:12px;text-align:center">Nếu bạn không yêu cầu thay đổi mật khẩu, vui lòng bỏ qua email này.</p>
          </div>
        `,
      });
      this.logger.log(`📧 Mã reset password đã gửi tới ${to}`);
    } catch (error) {
      this.logger.error(`❌ Lỗi gửi email reset code: ${error}`);
    }
  }
}
