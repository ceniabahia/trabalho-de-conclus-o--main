using MinhaApi.Models;

namespace MinhaApi.Services;

public interface IVendasService
{
    IEnumerable<VendasResponse> GetAll();

    VendasResponse? GetById(int id);

    Task<VendasResponse> Create(VendasRequest request);
}