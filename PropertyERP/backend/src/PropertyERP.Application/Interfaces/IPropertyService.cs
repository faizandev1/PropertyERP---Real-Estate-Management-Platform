using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IPropertyService
{
    Task<PropertyResponse> CreatePropertyAsync(Guid userId, PropertyCreateRequest request);

    Task<PropertyResponse> UpdatePropertyAsync(Guid userId, PropertyUpdateRequest request);

    Task<PropertyResponse> DeletePropertyAsync(Guid userId, PropertyDeleteRequest request);

    Task<List<PropertyResponse>> GetMyPropertiesAsync(Guid userId);

    Task<PropertyResponse> GetMyPropertyDetailAsync(Guid userId, Guid propertyId);

    Task<PropertySearchResponse> GetLivePropertiesAsync(PropertySearchRequest request, bool includeContact);

    Task<PropertyResponse> GetLivePropertyDetailAsync(Guid propertyId, bool includeContact);

    Task<PropertyResponse> ToggleBookedAsync(Guid userId, PropertyBookedRequest request);

    Task<PropertyMediaResponse> AddPropertyMediaAsync(Guid userId, PropertyMediaRequest request);

    Task<List<PropertyMediaResponse>> GetPropertyMediaAsync(Guid propertyId);

    Task<PropertyMediaResponse> DeletePropertyMediaAsync(
        Guid userId,
        DeletePropertyMediaRequest request,
        string webRootPath
    );
}