namespace MinhaApi.Services
{
    public interface IEmailService
    {
        Task EnviarEmailAsync(
            string destinatario,
            string assunto,
            string mensagem);
        Task EnviarEmailAsync(object email, string assunto, string mensagem);
    }
}