using PropertyERP.Domain.Entities;

namespace PropertyERP.Application.Interfaces;

public interface IJwtTokenService
{
    string GenerateToken(User user);
}