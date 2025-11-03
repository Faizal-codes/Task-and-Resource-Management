using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters; // Added for IAsyncActionFilter, ActionExecutingContext, ActionExecutionDelegate
using System.Security.Claims; // Added for ClaimTypes
using System.Linq;
using System.Threading.Tasks;

namespace TaskResourceApi.Middleware.Attributes;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false, Inherited = true)]
public class RoleAuthorizeAttribute : TypeFilterAttribute
{
    public string[] Roles { get; } // Added public Roles property to fix CS1061

    public RoleAuthorizeAttribute(params string[] roles) : base(typeof(RoleAuthorizationFilter))
    {
        Roles = roles;
        Arguments = new object[] { roles };
    }
}

internal class RoleAuthorizationFilter : IAsyncActionFilter
{
    private readonly string[] _roles;

    public RoleAuthorizationFilter(string[] roles)
    {
        _roles = roles;
    }

    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var user = context.HttpContext.User;

        if (!user.Identity.IsAuthenticated)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        var userRole = user.FindFirst(ClaimTypes.Role)?.Value;
        if (string.IsNullOrEmpty(userRole) || !_roles.Any(r => string.Equals(r, userRole, StringComparison.OrdinalIgnoreCase)))
        {
            context.Result = new ForbidResult();
            return;
        }

        await next();
    }
}