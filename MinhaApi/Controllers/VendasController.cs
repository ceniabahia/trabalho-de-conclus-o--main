
using MinhaApi.Models;
using MinhaApi.Services;
using MinhaApi.Hubs;

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

[ApiController]
[Route("api/[controller]")]
public class VendasController : ControllerBase
{
    private readonly IVendasService _service;
    private readonly IHubContext<NotificacaoHub> _hubContext;
    private readonly ILogger<VendasController> _logger;

    public VendasController(
        IVendasService service,
        IHubContext<NotificacaoHub> hubContext,
        ILogger<VendasController> logger)
    {
        _service = service;
        _hubContext = hubContext;
        _logger = logger;
    }

    [HttpGet]
    public IActionResult GetAll()
    {
        var vendas = _service.GetAll();
        return Ok(vendas);
    }

    [HttpGet("{id}")]
    public IActionResult GetById(int id)
    {
        var venda = _service.GetById(id);

        if (venda == null)
            return NotFound();

        return Ok(venda);
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] VendasRequest request)
    {
        var venda = await _service.Create(request);

        // Envia notificação após salvar a venda
        try
        {
            await _hubContext.Clients.All.SendAsync(
                "NovaVenda",
                new
                {
                    vendaId = venda.Id,
                    mensagem = "Uma nova venda foi registrada!",
                    data = DateTime.UtcNow
                }
            );
        }
        catch (Exception ex)
        {
            // A venda continua registrada mesmo se a notificação falhar.
            _logger.LogError(
                ex,
                "Erro ao enviar notificação da nova venda.");
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = venda.Id },
            venda);
    }
}
