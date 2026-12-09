using System.Net;
using System.Net.Mail;

namespace MinhaApi.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task EnviarEmailAsync(
            string destinatario,
            string assunto,
            string mensagem)
        {
            var emailRemetente =
                _configuration["Email:Remetente"];

            var senha =
                _configuration["Email:Senha"];

            var smtp =
                _configuration["Email:Smtp"];

            var porta =
                int.Parse(_configuration["Email:Porta"]!);

            if (string.IsNullOrWhiteSpace(emailRemetente) ||
                string.IsNullOrWhiteSpace(senha) ||
                string.IsNullOrWhiteSpace(smtp))
            {
                throw new InvalidOperationException(
                    "Configurações de e-mail incompletas.");
            }

            using var mail = new MailMessage();

            mail.From = new MailAddress(emailRemetente);
            mail.To.Add(destinatario);
            mail.Subject = assunto;
            mail.Body = mensagem;
            mail.IsBodyHtml = true;

            using var cliente = new SmtpClient(smtp, porta);

            cliente.EnableSsl = true;
            cliente.Credentials = new NetworkCredential(
                emailRemetente,
                senha
            );

            await cliente.SendMailAsync(mail);
        }

        public Task EnviarEmailAsync(object email, string assunto, string mensagem)
        {
            throw new NotImplementedException();
        }
    }
}