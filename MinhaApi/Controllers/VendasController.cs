
using MinhaApi.Models;
using MinhaApi.Services;
using MinhaApi.Hubs;

using ClosedXML.Excel;

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

using System.Globalization;
using System.Text;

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

    // LISTAR TODAS AS VENDAS
    [HttpGet]
    public IActionResult GetAll()
    {
        var vendas = _service.GetAll();
        return Ok(vendas);
    }

    // BUSCAR VENDA POR ID
    [HttpGet("{id}")]
    public IActionResult GetById(int id)
    {
        var venda = _service.GetById(id);

        if (venda == null)
            return NotFound();

        return Ok(venda);
    }

    // CADASTRAR VENDA
    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] VendasRequest request)
    {
        var venda = await _service.Create(request);

        // NOTIFICAÇÃO EM TEMPO REAL COM SIGNALR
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
            _logger.LogError(
                ex,
                "Erro ao enviar notificação da nova venda.");
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = venda.Id },
            venda);
    }

    // EXPORTAR VENDAS PARA EXCEL
    [HttpGet("exportar/excel")]
    public IActionResult ExportarExcel()
    {
        var vendas = _service.GetAll().ToList();

        using var workbook = new XLWorkbook();

        var worksheet = workbook.Worksheets.Add("Vendas");

        // CABEÇALHOS
        worksheet.Cell(1, 1).Value = "ID";
        worksheet.Cell(1, 2).Value = "ID Cliente";
        worksheet.Cell(1, 3).Value = "Cliente";
        worksheet.Cell(1, 4).Value = "ID Produto";
        worksheet.Cell(1, 5).Value = "Produto";
        worksheet.Cell(1, 6).Value = "Quantidade";
        worksheet.Cell(1, 7).Value = "Valor Total";
        worksheet.Cell(1, 8).Value = "Data da Venda";

        // DADOS
        int linha = 2;

        foreach (var venda in vendas)
        {
            worksheet.Cell(linha, 1).Value = venda.Id;
            worksheet.Cell(linha, 2).Value = venda.ClienteId;
            worksheet.Cell(linha, 3).Value = venda.ClienteNome;
            worksheet.Cell(linha, 4).Value = venda.ProdutoId;
            worksheet.Cell(linha, 5).Value = venda.ProdutoNome;
            worksheet.Cell(linha, 6).Value = venda.Quantidade;
            worksheet.Cell(linha, 7).Value = venda.ValorTotal;
            worksheet.Cell(linha, 8).Value = venda.DataVenda;

            linha++;
        }

        // FORMATAÇÃO
        var cabecalho = worksheet.Range(1, 1, 1, 8);

        cabecalho.Style.Font.Bold = true;
        cabecalho.Style.Fill.BackgroundColor = XLColor.LightBlue;

        worksheet.Column(7).Style.NumberFormat.Format = "R$ #,##0.00";
        worksheet.Column(8).Style.DateFormat.Format = "dd/MM/yyyy HH:mm";

        worksheet.Columns().AdjustToContents();
        worksheet.SheetView.FreezeRows(1);

        using var stream = new MemoryStream();

        workbook.SaveAs(stream);

        return File(
            stream.ToArray(),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "vendas.xlsx"
        );
    }

    // EXPORTAR VENDAS PARA CSV
    [HttpGet("exportar/csv")]
    public IActionResult ExportarCsv()
    {
        var vendas = _service.GetAll().ToList();

        var cultura = CultureInfo.GetCultureInfo("pt-BR");

        var linhas = new List<string>();

        // CABEÇALHO
        linhas.Add(string.Join(";", new[]
        {
            "ID",
            "Cliente",
            "Produto",
            "Quantidade",
            "Valor Total",
            "Data da Venda"
        }));

        // DADOS
        foreach (var venda in vendas)
        {
            var campos = new[]
            {
                venda.Id.ToString(),
                venda.ClienteNome ?? "",
                venda.ProdutoNome ?? "",
                venda.Quantidade.ToString(),
                venda.ValorTotal.ToString("F2", cultura),
                venda.DataVenda.ToString("dd/MM/yyyy HH:mm")
            };

            linhas.Add(string.Join(";", campos.Select(EscaparCsv)));
        }

        var conteudo = string.Join("\r\n", linhas);

        // UTF-8 COM BOM PARA FACILITAR A ABERTURA NO EXCEL
        var bytes = Encoding.UTF8.GetPreamble()
            .Concat(Encoding.UTF8.GetBytes(conteudo))
            .ToArray();

        return File(
            bytes,
            "text/csv; charset=utf-8",
            "vendas.csv"
        );
    }

    // ESCAPAR CAMPOS DO CSV
    private static string EscaparCsv(string valor)
    {
        return "\"" + valor.Replace("\"", "\"\"") + "\"";
    }
}
