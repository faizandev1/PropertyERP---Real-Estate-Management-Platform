using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IPropertyFilterService
{
    Task<PropertyFilterOptionsResponse> GetOptionsAsync();
}