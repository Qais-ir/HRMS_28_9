using HRMS.DbContexts;
using HRMS.Dtos.Employee;
using HRMS.Dtos.Shared;
using HRMS.Enums;
using HRMS.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace HRMS.Controllers
{
    // Data Annotations => Class, Methods, Properties, Parameters
    //[Authorize]
    [Route("api/[controller]")] // api/Employees
    [ApiController]
    public class EmployeesController : ControllerBase
    {
        // CRUD Operations
        // C : Create
        // R : Read
        // U : Update
        // D : Delete

        // Dependency Injection
        private readonly HRMSContext _dbContext;//= new HRMSContext();
        public EmployeesController(HRMSContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpGet]
        public IActionResult GetByCriteria([FromQuery] SearchEmployeeDto searchEmployeeDto)
        {
            try
            {
                // Extracted From Token
                var role = User.FindFirst(ClaimTypes.Role)?.Value;
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                var data = from emp in _dbContext.Employees
                           from dep in _dbContext.Departments.Where(x => x.Id == emp.DepartmentId).DefaultIfEmpty() // -> Left Join
                           from man in _dbContext.Employees.Where(x => x.Id == emp.ManagerId).DefaultIfEmpty()
                           from lookup in _dbContext.Lookups.Where(x => x.Id == emp.PositionId).DefaultIfEmpty()

                           where (searchEmployeeDto.PositionId == null || emp.PositionId == searchEmployeeDto.PositionId) &&
                                 (searchEmployeeDto.Name == null || emp.FirstName.ToUpper().Contains(searchEmployeeDto.Name.ToUpper())) &&
                                 (searchEmployeeDto.IsActive == null || emp.IsActive == searchEmployeeDto.IsActive)
                           orderby emp.Id descending
                           select new EmployeeDto
                           {
                               Id = emp.Id,
                               FullName = emp.FirstName + " " + emp.LastName,
                               FirstName = emp.FirstName,
                               LastName = emp.LastName,
                               PositionId = emp.PositionId,
                               PositionName = lookup.Name,
                               BirthDate = emp.BirthDate,
                               StartDate = emp.StartDate,
                               EndDate = emp.EndDate,
                               Salary = emp.Salary,
                               DepartmentId = dep.Id,
                               DepartmentName = dep.Name,
                               ManagerId = man.Id,
                               ManagerName = man.FirstName + " " + man.LastName,
                               UserId = emp.UserId,
                               PhoneNumber = emp.PhoneNumber,
                               IsActive = emp.IsActive,
                               Email = emp.Email,
                           };

                //if (role?.ToUpper() != "ADMIN" && role?.ToUpper() != "HR")
                //{
                //    data = data.Where(x => x.UserId == long.Parse(userId));
                //}

                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new Exception("An unexpected error occurred"));
            }
          
        }

        [HttpGet("{id:long}")] // Route Parameter
        public IActionResult GetById(long id)
        {

            try
            {
                //  var data = _dbContext.Employees.Join(
                //    _dbContext.Departments,
                //    employee => employee.DepartmentId,
                //    department => department.Id,
                //    (employee, department) => new EmployeeDto
                //    {
                //        Id = employee.Id,
                //        FullName = employee.FirstName + " " + employee.LastName,
                //        Position = employee.Position,
                //        BirthDate = employee.BirthDate,
                //        StartDate = employee.StartDate,
                //        EndDate = employee.EndDate,
                //        DepartmentId = employee.DepartmentId,
                //        DepartmentName = department.Name,
                //    }
                //).FirstOrDefault(x => x.Id == id);

                var data = _dbContext.Employees.Select(x => new EmployeeDto
                {
                    Id = x.Id,
                    FullName = x.FirstName + " " + x.LastName,
                    PositionId = x.PositionId,
                    PositionName = x.Lookups.Name,
                    BirthDate = x.BirthDate,
                    StartDate = x.StartDate,
                    EndDate = x.EndDate,
                    Salary = x.Salary,
                    DepartmentId = x.DepartmentId,
                    DepartmentName = x.Department.Name,
                    ManagerId = x.ManagerId,
                    ManagerName = x.Manager.FirstName + " " + x.Manager.LastName
                }).FirstOrDefault(x => x.Id == id);

                //var data = _dbContext.Employees.Include(x => x.Department).Include(x => x.Manager).FirstOrDefault(x => x.Id == id);

                if (data == null)
                {
                    return NotFound(new Exception("Employee Not Found")); // 404
                }

                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new Exception("An unexpected error occurred"));
            }

          
        }

        // Eager Loading => Include(x => x.Department)
        // Projection => Select
        // Lazy Loading ??

       // [Authorize(Roles = "HR,Admin")]
        [HttpPost]
        public IActionResult Create([FromBody] SaveEmployeeDto employeeDto)
        {
            try
            {
                if (employeeDto.EndDate != null && employeeDto.EndDate < employeeDto.StartDate)
                {
                    return BadRequest(new Exception("End Date cannot be earlier than Start Date"));
                }


                var user = new User()
                {
                    Id = 0,
                    Username = $"{employeeDto.FirstName}_{employeeDto.LastName}_HRMS", // Ahmad_Kreem_HRMS
                    HashedPassword = BCrypt.Net.BCrypt.HashPassword($"{employeeDto.FirstName}@123"),
                    IsAdmin = false
                };

                var existUser = _dbContext.Users.Any(x => x.Username.ToUpper() == user.Username.ToUpper());
                if (existUser)
                {
                    return BadRequest(new Exception("Cannot Add Employee: Username Already Exist"));
                }
                _dbContext.Users.Add(user);


                var employee = new Employee
                {
                    Id = 0, //(employees.LastOrDefault()?.Id ?? 0) + 1,
                    FirstName = employeeDto.FirstName,
                    LastName = employeeDto.LastName,
                    PositionId = employeeDto.PositionId,
                    BirthDate = employeeDto.BirthDate.Value,
                    StartDate = employeeDto.StartDate.Value,
                    EndDate = employeeDto.EndDate,
                    Email = employeeDto.Email,
                    IsActive = employeeDto.IsActive,
                    PhoneNumber = employeeDto.PhoneNumber,
                    Salary = employeeDto.Salary,
                    DepartmentId = employeeDto.DepartmentId,
                    ManagerId = employeeDto.ManagerId,
                    //UserId = user.Id
                    User = user
                };

                _dbContext.Employees.Add(employee);
                _dbContext.SaveChanges();

                return Ok(employee.Id);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new Exception("An unexpected error occurred"));
            }

        }

        //[Authorize(Roles = "HR,Admin")]
        [HttpPut("{id:long}")]
        //[HttpPatch]
        public IActionResult Update(long id, SaveEmployeeDto employeeDto)
        {
            try
            {
                if (id != employeeDto.Id)
                {
                    return BadRequest(new Exception("Id Mismatch"));
                }

                var employee = _dbContext.Employees.FirstOrDefault(x => x.Id == employeeDto.Id);
                if (employee == null)
                {
                    return NotFound(new Exception("Employee Does Not Exist"));
                }

                if (employeeDto.EndDate != null && employeeDto.EndDate < employeeDto.StartDate)
                {
                    return BadRequest(new Exception("End Date cannot be earlier than Start Date"));
                }

                employee.FirstName = employeeDto.FirstName;
                employee.LastName = employeeDto.LastName;
                employee.PositionId = employeeDto.PositionId;
                employee.BirthDate = employeeDto.BirthDate.Value;
                employee.StartDate = employeeDto.StartDate.Value;
                employee.EndDate = employeeDto.EndDate;
                employee.Email = employeeDto.Email;
                employee.IsActive = employeeDto.IsActive;
                employee.Salary = employeeDto.Salary;
                employee.PhoneNumber = employeeDto.PhoneNumber;
                employee.DepartmentId = employeeDto.DepartmentId;
                employee.ManagerId = employeeDto.ManagerId;

                _dbContext.SaveChanges();

                return Ok();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new Exception("An unexpected error occurred"));
            }
           
        }

        //[Authorize(Roles = "HR,Admin")]
        [HttpDelete("{id:long}")]
        public IActionResult Delete(long id)
        {
            try
            {
                var employee = _dbContext.Employees.FirstOrDefault(x => x.Id == id);
                if (employee == null)
                {
                    return NotFound(new Exception("Employee Does Not Exist"));
                }

                _dbContext.Employees.Remove(employee);
                _dbContext.SaveChanges();

                return Ok();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new Exception("An unexpected error occurred"));
            }
        }

        [HttpGet("managers-list")]
        public IActionResult ManagersList([FromQuery] long? empId)
        {
            try
            {
                var data = from emp in _dbContext.Employees
                           from pos in _dbContext.Lookups.Where(x => x.Id == emp.PositionId)
                           where emp.Id != empId &&
                           pos.MajorCode == (int)LookupMajorCodes.EmployeePositions &&
                           pos.MinorCode == (int)PositionsMinorCodes.Manager
                           select new ListDto
                           {
                               Id = emp.Id,
                               Name = emp.FirstName + " " + emp.LastName
                           };

                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new Exception("An unexpected error occurred"));
            }
        }
    }



    // Request Body | Query Parameter

    // Simple Type => string, int, double... // Query Parameter
    // Complex Type => Dto, Object... // Body

    // Can have multiple Query Parameters
    // Can only have one Request body

    // Get endpoints cannot have body
}
