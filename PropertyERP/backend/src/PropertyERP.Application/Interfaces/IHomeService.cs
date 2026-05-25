using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IHomeService
{
    Task<HomeSummaryResponse> GetSummaryAsync();
}